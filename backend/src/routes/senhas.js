import { Router } from 'express';
import { asyncHandler } from '../erros.js';
import { dadosDoPainel, emitirSenha } from '../services/senhas.js';

const router = Router();

// Totem (cliente anônimo): emite uma senha. Nenhum dado pessoal é coletado.
router.post(
  '/senhas',
  asyncHandler(async (req, res) => {
    const senha = await emitirSenha(req.body?.tipo);
    res.status(201).json(senha);
  })
);

// Painel de chamadas (público): 5 últimas senhas chamadas.
router.get(
  '/painel',
  asyncHandler(async (_req, res) => {
    res.json(await dadosDoPainel());
  })
);

export default router;
