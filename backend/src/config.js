import 'dotenv/config';

const num = (valor, padrao) => (valor !== undefined && valor !== '' ? Number(valor) : padrao);

export const config = {
  porta: num(process.env.PORT, 3001),
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: num(process.env.DB_PORT, 3306),
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'nassautickets',
  },
  jwtSecret: process.env.JWT_SECRET ?? 'chave-de-desenvolvimento-troque-em-producao',
  expediente: {
    inicio: num(process.env.EXPEDIENTE_INICIO, 7),
    fim: num(process.env.EXPEDIENTE_FIM, 17),
    ignorar: String(process.env.IGNORAR_EXPEDIENTE ?? 'false').toLowerCase() === 'true',
  },
  admin: {
    nome: process.env.ADMIN_NOME ?? 'Atendente Gestor',
    login: process.env.ADMIN_LOGIN ?? 'atendente',
    senha: process.env.ADMIN_SENHA ?? 'atendente123',
  },
  qtdGuiches: num(process.env.QTD_GUICHES, 5),
};

if (!process.env.JWT_SECRET) {
  console.warn('[aviso] JWT_SECRET não definido: usando chave de desenvolvimento.');
}
