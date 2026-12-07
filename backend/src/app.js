import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import { ErroHttp, asyncHandler } from './erros.js';
import { expedienteAberto } from './services/senhas.js';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import senhasRoutes from './routes/senhas.js';
import atendimentosRoutes from './routes/atendimentos.js';
import gestorRoutes from './routes/gestor.js';

export const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Verificação de saúde: o frontend usa esta rota para detectar falha do backend ou do banco.
app.get(
  '/api/saude',
  asyncHandler(async (_req, res) => {
    const expediente = {
      aberto: expedienteAberto(),
      inicio: config.expediente.inicio,
      fim: config.expediente.fim,
    };
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', banco: 'ok', expediente });
    } catch {
      res.status(503).json({ status: 'degradado', banco: 'falha', expediente, erro: 'Banco de dados indisponível.' });
    }
  })
);

app.use('/api', authRoutes);
app.use('/api', senhasRoutes);
app.use('/api', atendimentosRoutes);
app.use('/api', gestorRoutes);

app.use('/api', (_req, _res, next) => next(new ErroHttp(404, 'Rota não encontrada.')));

// eslint-disable-next-line no-unused-vars
app.use((erro, _req, res, _next) => {
  if (erro instanceof ErroHttp) return res.status(erro.status).json({ erro: erro.message });
  if (erro?.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  if (erro?.code && /^(ECONN|PROTOCOL_|ER_ACCESS|ER_BAD_DB|ETIMEDOUT|ENOTFOUND)/.test(erro.code)) {
    console.error('[banco]', erro.code, erro.message);
    return res.status(503).json({ erro: 'Banco de dados indisponível. Tente novamente em instantes.' });
  }
  console.error('[erro]', erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});
