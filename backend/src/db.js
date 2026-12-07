import mysql from 'mysql2/promise';
import { config } from './config.js';

export const pool = mysql.createPool({
  ...config.db,
  charset: 'utf8mb4',
  dateStrings: true, // DATETIME volta como texto 'YYYY-MM-DD HH:mm:ss' (sem conversão de fuso)
  waitForConnections: true,
  connectionLimit: 10,
});

const ER_LOCK_DEADLOCK = 1213;

// Executa fn(conn) dentro de uma transação. Repete até 3 vezes em caso de deadlock.
export async function transacao(fn) {
  for (let tentativa = 1; ; tentativa++) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const resultado = await fn(conn);
      await conn.commit();
      return resultado;
    } catch (erro) {
      await conn.rollback().catch(() => {});
      if (erro.errno === ER_LOCK_DEADLOCK && tentativa < 3) continue;
      throw erro;
    } finally {
      conn.release();
    }
  }
}
