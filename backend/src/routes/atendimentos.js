import { Router } from 'express';
import { ErroHttp, asyncHandler } from '../erros.js';
import { autenticar } from '../middlewares/auth.js';
import {
  atendimentosAtuais,
  chamarNovamente,
  chamarProxima,
  finalizarAtendimento,
  iniciarAtendimento,
  registrarNaoComparecimento,
  resumoDaFila,
} from '../services/senhas.js';

const router = Router();
router.use(autenticar);

const idSenha = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ErroHttp(400, 'Identificador de senha inválido.');
  return id;
};

router.get('/fila', asyncHandler(async (_req, res) => res.json(await resumoDaFila())));

router.get('/atendimentos/atuais', asyncHandler(async (_req, res) => res.json(await atendimentosAtuais())));

router.post(
  '/atendimentos/chamar',
  asyncHandler(async (req, res) => {
    const guiche = Number(req.body?.guiche);
    if (!Number.isInteger(guiche) || guiche < 1) throw new ErroHttp(400, 'Informe o número do guichê.');
    res.json(await chamarProxima(req.usuario, guiche));
  })
);

router.post('/atendimentos/:id/chamar-novamente', asyncHandler(async (req, res) => res.json(await chamarNovamente(req.usuario, idSenha(req)))));
router.post('/atendimentos/:id/iniciar', asyncHandler(async (req, res) => res.json(await iniciarAtendimento(req.usuario, idSenha(req)))));
router.post('/atendimentos/:id/finalizar', asyncHandler(async (req, res) => res.json(await finalizarAtendimento(req.usuario, idSenha(req)))));
router.post('/atendimentos/:id/nao-compareceu', asyncHandler(async (req, res) => res.json(await registrarNaoComparecimento(req.usuario, idSenha(req)))));

export default router;
