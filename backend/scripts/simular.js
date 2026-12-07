// Gera dados de demonstração (dias anteriores) para testar os relatórios.
// Uso: npm run db:simular -- 5   (simula os 5 dias anteriores a hoje)
import { pool } from '../src/db.js';
import { simularDia } from '../src/domain/simulacao.js';
import { dataISO, formatarNumero } from '../src/domain/numeracao.js';

const dias = Math.max(1, Number(process.argv[2]) || 3);
const pad = (n) => String(n).padStart(2, '0');
const hms = (seg) => `${pad(Math.floor(seg / 3600))}:${pad(Math.floor((seg % 3600) / 60))}:${pad(seg % 60)}`;

try {
  const [[usuario]] = await pool.query('SELECT id FROM usuarios ORDER BY id LIMIT 1');
  if (!usuario) throw new Error('Nenhum usuário encontrado. Rode "npm run db:init" antes.');

  for (let d = dias; d >= 1; d--) {
    const data = new Date();
    data.setHours(12, 0, 0, 0);
    data.setDate(data.getDate() - d);
    const iso = dataISO(data);

    const [[{ qtd }]] = await pool.query('SELECT COUNT(*) AS qtd FROM senhas WHERE data_emissao = ?', [iso]);
    if (qtd > 0) {
      console.log(`${iso}: já possui senhas, ignorado.`);
      continue;
    }

    const senhas = simularDia({ qtdSenhas: 70 + Math.floor(Math.random() * 40), guiches: 3 });
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const ultimo = { SP: 0, SG: 0, SE: 0 };
      for (const s of senhas) {
        ultimo[s.tipo] = Math.max(ultimo[s.tipo], s.sequencia);
        const [r] = await conn.query(
          `INSERT INTO senhas (numero, tipo, sequencia, estado, data_emissao, emitida_em, descartada_em)
           VALUES (?,?,?,?,?,?,?)`,
          [
            formatarNumero(data, s.tipo, s.sequencia), s.tipo, s.sequencia, s.estado, iso,
            `${iso} ${hms(s.emitidaSeg)}`,
            s.descartadaSeg ? `${iso} ${hms(s.descartadaSeg)}` : null,
          ]
        );
        if (s.chamada1Seg === undefined) continue;
        const [a] = await conn.query(
          `INSERT INTO atendimentos (senha_id, usuario_id, guiche_numero, inicio_em, fim_em, criado_em)
           VALUES (?,?,?,?,?,?)`,
          [
            r.insertId, usuario.id, s.guiche,
            s.inicioSeg ? `${iso} ${hms(s.inicioSeg)}` : null,
            s.fimSeg ? `${iso} ${hms(s.fimSeg)}` : null,
            `${iso} ${hms(s.chamada1Seg)}`,
          ]
        );
        await conn.query(
          'INSERT INTO chamadas (atendimento_id, senha_id, ordem, guiche_numero, em) VALUES (?,?,?,?,?)',
          [a.insertId, r.insertId, 1, s.guiche, `${iso} ${hms(s.chamada1Seg)}`]
        );
        if (s.chamada2Seg !== undefined) {
          await conn.query(
            'INSERT INTO chamadas (atendimento_id, senha_id, ordem, guiche_numero, em) VALUES (?,?,?,?,?)',
            [a.insertId, r.insertId, 2, s.guiche, `${iso} ${hms(s.chamada2Seg)}`]
          );
        }
      }
      for (const tipo of ['SP', 'SG', 'SE']) {
        await conn.query('INSERT INTO sequencias (data, tipo, ultimo) VALUES (?,?,?)', [iso, tipo, ultimo[tipo]]);
      }
      await conn.commit();
      console.log(`${iso}: ${senhas.length} senhas simuladas.`);
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }
} catch (erro) {
  console.error('Falha na simulação:', erro.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
