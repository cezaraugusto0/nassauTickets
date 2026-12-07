import { pool } from '../db.js';
import { ErroHttp } from '../erros.js';
import { calcularRelatorio } from '../domain/relatorios.js';

async function carregarLinhas(inicio, fim) {
  const [linhas] = await pool.query(
    `SELECT s.numero, s.tipo, s.estado, s.emitida_em, s.descartada_em,
            a.guiche_numero, a.inicio_em, a.fim_em, u.nome AS atendente,
            c1.em AS chamada1_em, c2.em AS chamada2_em
     FROM senhas s
     LEFT JOIN atendimentos a ON a.senha_id = s.id
     LEFT JOIN usuarios u ON u.id = a.usuario_id
     LEFT JOIN chamadas c1 ON c1.senha_id = s.id AND c1.ordem = 1
     LEFT JOIN chamadas c2 ON c2.senha_id = s.id AND c2.ordem = 2
     WHERE s.data_emissao BETWEEN ? AND ?
     ORDER BY s.id`,
    [inicio, fim]
  );
  return linhas;
}

const ehData = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t ?? '');
const ehMes = (t) => /^\d{4}-(0[1-9]|1[0-2])$/.test(t ?? '');

export async function relatorioDiario(data) {
  if (!ehData(data)) throw new ErroHttp(400, 'Informe a data no formato AAAA-MM-DD.');
  const linhas = await carregarLinhas(data, data);
  return { tipo: 'diario', periodo: { inicio: data, fim: data }, ...calcularRelatorio(linhas) };
}

export async function relatorioMensal(mes) {
  if (!ehMes(mes)) throw new ErroHttp(400, 'Informe o mês no formato AAAA-MM.');
  const [ano, m] = mes.split('-').map(Number);
  const ultimoDia = new Date(ano, m, 0).getDate();
  const inicio = `${mes}-01`;
  const fim = `${mes}-${String(ultimoDia).padStart(2, '0')}`;
  const linhas = await carregarLinhas(inicio, fim);
  return { tipo: 'mensal', periodo: { inicio, fim }, ...calcularRelatorio(linhas) };
}
