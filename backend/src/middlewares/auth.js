import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ErroHttp } from '../erros.js';

export function autenticar(req, _res, next) {
  const cabecalho = req.headers.authorization ?? '';
  const [tipo, token] = cabecalho.split(' ');
  if (tipo !== 'Bearer' || !token) return next(new ErroHttp(401, 'Faça login para continuar.'));
  try {
    const dados = jwt.verify(token, config.jwtSecret);
    req.usuario = { id: dados.sub, nome: dados.nome, gestor: Boolean(dados.gestor) };
    next();
  } catch {
    next(new ErroHttp(401, 'Sessão expirada. Faça login novamente.'));
  }
}

export function exigirGestor(req, _res, next) {
  if (!req.usuario?.gestor) return next(new ErroHttp(403, 'Acesso restrito ao gestor.'));
  next();
}
