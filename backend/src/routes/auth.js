import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { pool } from '../db.js';
import { ErroHttp, asyncHandler } from '../erros.js';
import { autenticar } from '../middlewares/auth.js';

const router = Router();

// Limitador simples de tentativas de login (5 falhas por IP a cada 15 minutos).
const tentativas = new Map();
const JANELA_MS = 15 * 60 * 1000;
const MAX_FALHAS = 5;

function bloqueado(ip) {
  const t = tentativas.get(ip);
  if (!t) return false;
  if (Date.now() - t.desde > JANELA_MS) {
    tentativas.delete(ip);
    return false;
  }
  return t.falhas >= MAX_FALHAS;
}

function registrarFalha(ip) {
  const t = tentativas.get(ip) ?? { falhas: 0, desde: Date.now() };
  t.falhas += 1;
  tentativas.set(ip, t);
}

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const ip = req.ip;
    if (bloqueado(ip)) throw new ErroHttp(429, 'Muitas tentativas. Aguarde alguns minutos.');

    const { login, senha } = req.body ?? {};
    if (typeof login !== 'string' || typeof senha !== 'string' || !login || !senha) {
      throw new ErroHttp(400, 'Informe login e senha.');
    }

    const [[usuario]] = await pool.query('SELECT * FROM usuarios WHERE login = ? AND ativo = 1', [login]);
    const ok = usuario && (await bcrypt.compare(senha, usuario.senha_hash));
    if (!ok) {
      registrarFalha(ip);
      throw new ErroHttp(401, 'Login ou senha inválidos.');
    }
    tentativas.delete(ip);

    const token = jwt.sign({ nome: usuario.nome, gestor: Boolean(usuario.eh_gestor) }, config.jwtSecret, {
      subject: String(usuario.id),
      expiresIn: '8h',
    });
    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, gestor: Boolean(usuario.eh_gestor) } });
  })
);

router.get('/me', autenticar, (req, res) => res.json({ usuario: req.usuario }));

export default router;
