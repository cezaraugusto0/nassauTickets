import { config } from '../config.js';
import { pool, transacao } from '../db.js';
import { ErroHttp } from '../erros.js';
import { ESTADOS, ESTADOS_ATIVOS, validarTransicao } from '../domain/estados.js';
import { TIPOS, formatarNumero, dataISO, dataHoraSQL } from '../domain/numeracao.js';
import { escolherProximoTipo } from '../domain/fila.js';
import { dentroDoExpediente, expedienteEncerrado } from '../domain/expediente.js';

export const NOME_TIPO = { SP: 'Prioritária', SG: 'Geral', SE: 'Retirada de Exames' };

export function expedienteAberto(agora = new Date()) {
  return config.expediente.ignorar || dentroDoExpediente(agora, config.expediente.inicio, config.expediente.fim);
}

function exigirExpediente() {
  if (!expedienteAberto()) {
    throw new ErroHttp(409, `Fora do expediente (${config.expediente.inicio}h às ${config.expediente.fim}h).`);
  }
}

async function registrarEstado(conn, senhaId, estado, usuarioId, agora) {
  await conn.query('INSERT INTO historico_estados (senha_id, estado, usuario_id, em) VALUES (?,?,?,?)', [
    senhaId,
    estado,
    usuarioId ?? null,
    agora,
  ]);
}

async function mudarEstado(conn, senha, para, usuarioId, agora) {
  try {
    validarTransicao(senha.estado, para);
  } catch {
    throw new ErroHttp(409, `Operação não permitida para a senha ${senha.numero} no estado ${senha.estado}.`);
  }
  await conn.query('UPDATE senhas SET estado = ? WHERE id = ?', [para, senha.id]);
  await registrarEstado(conn, senha.id, para, usuarioId, agora);
  senha.estado = para;
}

// ---------- Emissão (totem) ----------
export async function emitirSenha(tipo) {
  if (!TIPOS.includes(tipo)) throw new ErroHttp(400, 'Tipo de senha inválido. Use SP, SG ou SE.');
  exigirExpediente();

  const agora = new Date();
  const hoje = dataISO(agora);
  const agoraSQL = dataHoraSQL(agora);

  return transacao(async (conn) => {
    // O UPSERT já trava a linha da sequência até o fim da transação (sem números repetidos).
    await conn.query(
      `INSERT INTO sequencias (data, tipo, ultimo) VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE ultimo = ultimo + 1`,
      [hoje, tipo]
    );
    const [[linha]] = await conn.query('SELECT ultimo FROM sequencias WHERE data = ? AND tipo = ?', [hoje, tipo]);
    const sequencia = linha.ultimo;
    const numero = formatarNumero(agora, tipo, sequencia);

    const [res] = await conn.query(
      `INSERT INTO senhas (numero, tipo, sequencia, estado, data_emissao, emitida_em)
       VALUES (?, ?, ?, 'EMITIDA', ?, ?)`,
      [numero, tipo, sequencia, hoje, agoraSQL]
    );
    const senha = { id: res.insertId, numero, estado: ESTADOS.EMITIDA };
    await registrarEstado(conn, senha.id, ESTADOS.EMITIDA, null, agoraSQL);
    await mudarEstado(conn, senha, ESTADOS.AGUARDANDO, null, agoraSQL);

    return { id: senha.id, numero, tipo, tipoNome: NOME_TIPO[tipo], sequencia, estado: senha.estado, emitidaEm: agoraSQL };
  });
}

// ---------- Chamada da próxima senha ----------
export async function chamarProxima(usuario, guicheNumero) {
  exigirExpediente();
  const agora = new Date();
  const hoje = dataISO(agora);
  const agoraSQL = dataHoraSQL(agora);

  return transacao(async (conn) => {
    // Trava global: se dois atendentes pedirem ao mesmo tempo, um espera o outro terminar.
    // O segundo, ao entrar, já enxerga a senha tomada pelo primeiro e recebe a seguinte.
    await conn.query('SELECT id FROM controle_fila WHERE id = 1 FOR UPDATE');

    const [[guiche]] = await conn.query('SELECT numero FROM guiches WHERE numero = ? AND ativo = 1', [guicheNumero]);
    if (!guiche) throw new ErroHttp(400, 'Guichê inexistente ou inativo.');

    const [ocupado] = await conn.query(
      `SELECT s.numero FROM atendimentos a JOIN senhas s ON s.id = a.senha_id
       WHERE a.guiche_numero = ? AND s.estado IN (${ESTADOS_ATIVOS.map(() => '?').join(',')}) LIMIT 1`,
      [guicheNumero, ...ESTADOS_ATIVOS]
    );
    if (ocupado.length) {
      throw new ErroHttp(409, `O guichê ${guicheNumero} ainda tem a senha ${ocupado[0].numero} em andamento.`);
    }

    const [contagem] = await conn.query(
      `SELECT tipo, COUNT(*) AS qtd FROM senhas
       WHERE estado = 'AGUARDANDO' AND data_emissao = ? AND descartada_em IS NULL GROUP BY tipo`,
      [hoje]
    );
    const disponiveis = { SP: 0, SG: 0, SE: 0 };
    for (const c of contagem) disponiveis[c.tipo] = Number(c.qtd);

    const [ultima] = await conn.query(
      `SELECT s.tipo FROM chamadas c JOIN senhas s ON s.id = c.senha_id
       WHERE c.ordem = 1 AND s.data_emissao = ? ORDER BY c.id DESC LIMIT 1`,
      [hoje]
    );
    const tipo = escolherProximoTipo(ultima[0]?.tipo ?? null, disponiveis);
    if (!tipo) throw new ErroHttp(404, 'Não há senhas aguardando atendimento.');

    const [[senha]] = await conn.query(
      `SELECT id, numero, tipo, sequencia, estado FROM senhas
       WHERE estado = 'AGUARDANDO' AND data_emissao = ? AND tipo = ? AND descartada_em IS NULL
       ORDER BY id ASC LIMIT 1 FOR UPDATE`,
      [hoje, tipo]
    );

    await mudarEstado(conn, senha, ESTADOS.CHAMADA, usuario.id, agoraSQL);
    const [atend] = await conn.query(
      'INSERT INTO atendimentos (senha_id, usuario_id, guiche_numero, criado_em) VALUES (?,?,?,?)',
      [senha.id, usuario.id, guicheNumero, agoraSQL]
    );
    await conn.query(
      'INSERT INTO chamadas (atendimento_id, senha_id, ordem, guiche_numero, em) VALUES (?,?,?,?,?)',
      [atend.insertId, senha.id, 1, guicheNumero, agoraSQL]
    );

    return dtoSenha(senha, guicheNumero, 1);
  });
}

function dtoSenha(senha, guiche, chamadas) {
  return {
    id: senha.id,
    numero: senha.numero,
    tipo: senha.tipo,
    tipoNome: NOME_TIPO[senha.tipo],
    sequencia: senha.sequencia,
    estado: senha.estado,
    guiche,
    chamadas,
  };
}

async function carregarParaAtualizar(conn, senhaId) {
  const [[senha]] = await conn.query(
    `SELECT s.id, s.numero, s.tipo, s.sequencia, s.estado, a.id AS atendimento_id, a.guiche_numero
     FROM senhas s JOIN atendimentos a ON a.senha_id = s.id WHERE s.id = ? FOR UPDATE`,
    [senhaId]
  );
  if (!senha) throw new ErroHttp(404, 'Senha não encontrada ou ainda não chamada.');
  return senha;
}

// ---------- "Chamar novamente" (2ª chamada) ----------
export async function chamarNovamente(usuario, senhaId) {
  const agoraSQL = dataHoraSQL();
  return transacao(async (conn) => {
    const senha = await carregarParaAtualizar(conn, senhaId);
    if (senha.estado === ESTADOS.CHAMADA_NOVAMENTE) {
      throw new ErroHttp(409, 'A senha já foi chamada duas vezes.');
    }
    await mudarEstado(conn, senha, ESTADOS.CHAMADA_NOVAMENTE, usuario.id, agoraSQL);
    await conn.query(
      'INSERT INTO chamadas (atendimento_id, senha_id, ordem, guiche_numero, em) VALUES (?,?,?,?,?)',
      [senha.atendimento_id, senha.id, 2, senha.guiche_numero, agoraSQL]
    );
    return dtoSenha(senha, senha.guiche_numero, 2);
  });
}

// ---------- Início, fim e não comparecimento ----------
export async function iniciarAtendimento(usuario, senhaId) {
  const agoraSQL = dataHoraSQL();
  return transacao(async (conn) => {
    const senha = await carregarParaAtualizar(conn, senhaId);
    await mudarEstado(conn, senha, ESTADOS.EM_ATENDIMENTO, usuario.id, agoraSQL);
    await conn.query('UPDATE atendimentos SET inicio_em = ? WHERE id = ?', [agoraSQL, senha.atendimento_id]);
    return dtoSenha(senha, senha.guiche_numero, 0);
  });
}

export async function finalizarAtendimento(usuario, senhaId) {
  const agoraSQL = dataHoraSQL();
  return transacao(async (conn) => {
    const senha = await carregarParaAtualizar(conn, senhaId);
    await mudarEstado(conn, senha, ESTADOS.ATENDIDA, usuario.id, agoraSQL);
    await conn.query('UPDATE atendimentos SET fim_em = ? WHERE id = ?', [agoraSQL, senha.atendimento_id]);
    return dtoSenha(senha, senha.guiche_numero, 0);
  });
}

export async function registrarNaoComparecimento(usuario, senhaId) {
  const agoraSQL = dataHoraSQL();
  return transacao(async (conn) => {
    const senha = await carregarParaAtualizar(conn, senhaId);
    if (senha.estado !== ESTADOS.CHAMADA_NOVAMENTE) {
      throw new ErroHttp(409, 'O não comparecimento só pode ser registrado após as duas chamadas.');
    }
    await mudarEstado(conn, senha, ESTADOS.NAO_COMPARECEU, usuario.id, agoraSQL);
    return dtoSenha(senha, senha.guiche_numero, 0);
  });
}

// ---------- Consultas ----------
export async function atendimentosAtuais() {
  const [linhas] = await pool.query(
    `SELECT s.id, s.numero, s.tipo, s.sequencia, s.estado, a.guiche_numero,
            (SELECT COUNT(*) FROM chamadas c WHERE c.senha_id = s.id) AS chamadas
     FROM atendimentos a JOIN senhas s ON s.id = a.senha_id
     WHERE s.estado IN (${ESTADOS_ATIVOS.map(() => '?').join(',')})
     ORDER BY a.id`,
    ESTADOS_ATIVOS
  );
  return linhas.map((l) => ({ ...dtoSenha(l, l.guiche_numero, Number(l.chamadas)) }));
}

export async function resumoDaFila() {
  const [linhas] = await pool.query(
    `SELECT tipo, COUNT(*) AS qtd FROM senhas
     WHERE estado = 'AGUARDANDO' AND data_emissao = ? AND descartada_em IS NULL GROUP BY tipo`,
    [dataISO()]
  );
  const r = { SP: 0, SG: 0, SE: 0 };
  for (const l of linhas) r[l.tipo] = Number(l.qtd);
  return r;
}

// Painel: as 5 últimas senhas chamadas (nunca mostra a próxima da fila).
export async function dadosDoPainel() {
  const hoje = dataISO();
  const [linhas] = await pool.query(
    `SELECT c.id AS evento_id, c.ordem, c.guiche_numero, c.em, s.numero, s.tipo, s.sequencia
     FROM chamadas c JOIN senhas s ON s.id = c.senha_id
     WHERE c.id IN (
       SELECT MAX(c2.id) FROM chamadas c2 JOIN senhas s2 ON s2.id = c2.senha_id
       WHERE s2.data_emissao = ? GROUP BY c2.senha_id)
     ORDER BY c.id DESC LIMIT 5`,
    [hoje]
  );
  const ultimas = linhas.map((l) => ({
    eventoId: Number(l.evento_id),
    numero: l.numero,
    tipo: l.tipo,
    tipoNome: NOME_TIPO[l.tipo],
    sequencia: l.sequencia,
    guiche: l.guiche_numero,
    ultimaChamada: l.ordem === 2,
    chamadoEm: l.em,
  }));
  return { expedienteAberto: expedienteAberto(), ultimas, ultimoEvento: ultimas[0] ?? null };
}

// ---------- Fim do expediente ----------
export async function descartarSenhasPendentes(agora = new Date()) {
  const hoje = dataISO(agora);
  const encerrado = expedienteEncerrado(agora, config.expediente.fim) && !config.expediente.ignorar;
  const [res] = await pool.query(
    `UPDATE senhas SET descartada_em = ?
     WHERE estado = 'AGUARDANDO' AND descartada_em IS NULL AND data_emissao ${encerrado ? '<=' : '<'} ?`,
    [dataHoraSQL(agora), hoje]
  );
  return res.affectedRows;
}
