// Cria o banco, as tabelas, o usuário atendente/gestor e os guichês.
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { config } from '../src/config.js';
import { dataHoraSQL } from '../src/domain/numeracao.js';

const sqlBruto = await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8');
const sql = sqlBruto.replaceAll('nassautickets', config.db.database);

const conn = await mysql.createConnection({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  multipleStatements: true,
});

try {
  await conn.query(sql);
  console.log(`Banco "${config.db.database}" e tabelas prontos.`);

  await conn.query('INSERT IGNORE INTO controle_fila (id) VALUES (1)');

  const hash = await bcrypt.hash(config.admin.senha, 10);
  const [r] = await conn.query(
    `INSERT INTO usuarios (nome, login, senha_hash, eh_gestor, ativo, criado_em)
     VALUES (?, ?, ?, 1, 1, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome)`,
    [config.admin.nome, config.admin.login, hash, dataHoraSQL()]
  );
  console.log(r.affectedRows === 1 ? `Usuário "${config.admin.login}" criado.` : `Usuário "${config.admin.login}" já existia.`);

  for (let n = 1; n <= config.qtdGuiches; n++) {
    await conn.query('INSERT IGNORE INTO guiches (numero, ativo) VALUES (?, 1)', [n]);
  }
  console.log(`${config.qtdGuiches} guichê(s) disponíveis.`);
} catch (erro) {
  console.error('Falha ao inicializar o banco:', erro.code ?? '', erro.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
