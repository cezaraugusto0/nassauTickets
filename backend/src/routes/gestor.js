import { Router } from 'express';
import { pool } from '../db.js';
import { ErroHttp, asyncHandler } from '../erros.js';
import { autenticar, exigirGestor } from '../middlewares/auth.js';
import { relatorioDiario, relatorioMensal } from '../services/relatorios.js';

const router = Router();
router.use(autenticar);

// Guichês: o atendente vê os ativos; o gestor vê todos.
router.get(
  '/guiches',
  asyncHandler(async (req, res) => {
    const filtro = req.usuario.gestor && req.query.todos === '1' ? '' : 'WHERE ativo = 1';
    const [linhas] = await pool.query(`SELECT id, numero, ativo FROM guiches ${filtro} ORDER BY numero`);
    res.json(linhas.map((g) => ({ ...g, ativo: Boolean(g.ativo) })));
  })
);

router.post(
  '/guiches',
  exigirGestor,
  asyncHandler(async (req, res) => {
    const numero = Number(req.body?.numero);
    if (!Number.isInteger(numero) || numero < 1 || numero > 99) throw new ErroHttp(400, 'Número de guichê inválido (1 a 99).');
    try {
      const [r] = await pool.query('INSERT INTO guiches (numero, ativo) VALUES (?, 1)', [numero]);
      res.status(201).json({ id: r.insertId, numero, ativo: true });
    } catch (e) {
      if (e.code === 'ER_DUP_ENTRY') throw new ErroHttp(409, 'Já existe um guichê com esse número.');
      throw e;
    }
  })
);

router.patch(
  '/guiches/:id',
  exigirGestor,
  asyncHandler(async (req, res) => {
    const ativo = req.body?.ativo ? 1 : 0;
    const [r] = await pool.query('UPDATE guiches SET ativo = ? WHERE id = ?', [ativo, Number(req.params.id)]);
    if (!r.affectedRows) throw new ErroHttp(404, 'Guichê não encontrado.');
    res.json({ id: Number(req.params.id), ativo: Boolean(ativo) });
  })
);

// Relatórios (somente gestor)
router.get('/relatorios/diario', exigirGestor, asyncHandler(async (req, res) => res.json(await relatorioDiario(req.query.data))));
router.get('/relatorios/mensal', exigirGestor, asyncHandler(async (req, res) => res.json(await relatorioMensal(req.query.mes))));

export default router;
