import test from 'node:test';
import assert from 'node:assert/strict';
import { escolherProximoTipo } from '../src/domain/fila.js';
import { podeTransitar, validarTransicao } from '../src/domain/estados.js';
import { formatarNumero, dataISO, dataHoraSQL } from '../src/domain/numeracao.js';
import { dentroDoExpediente, expedienteEncerrado } from '../src/domain/expediente.js';
import { duracaoAtendimentoSegundos } from '../src/domain/tempos.js';
import { calcularRelatorio } from '../src/domain/relatorios.js';
import { criarRng, simularDia } from '../src/domain/simulacao.js';

test('numeração segue YYMMDD-PPSQ', () => {
  assert.equal(formatarNumero(new Date(2026, 11, 6), 'SG', 1), '261206-SG001');
  assert.equal(formatarNumero(new Date(2026, 0, 2), 'SP', 42), '260102-SP042');
  assert.throws(() => formatarNumero(new Date(), 'XX', 1));
  assert.equal(dataISO(new Date(2026, 11, 6)), '2026-12-06');
  assert.equal(dataHoraSQL(new Date(2026, 11, 6, 7, 5, 9)), '2026-12-06 07:05:09');
});

test('fila: alternância SP -> (SE|SG) -> SP', () => {
  const todos = { SP: 3, SE: 2, SG: 5 };
  assert.equal(escolherProximoTipo(null, todos), 'SP');
  assert.equal(escolherProximoTipo('SP', todos), 'SE');
  assert.equal(escolherProximoTipo('SE', todos), 'SP');
  assert.equal(escolherProximoTipo('SG', todos), 'SP');
  assert.equal(escolherProximoTipo('SP', { SP: 3, SE: 0, SG: 5 }), 'SG');
});

test('fila: filas vazias seguem a prioridade', () => {
  assert.equal(escolherProximoTipo('SP', { SP: 2, SE: 0, SG: 0 }), 'SP');
  assert.equal(escolherProximoTipo('SG', { SP: 0, SE: 1, SG: 4 }), 'SE');
  assert.equal(escolherProximoTipo('SE', { SP: 0, SE: 0, SG: 4 }), 'SG');
  assert.equal(escolherProximoTipo('SP', { SP: 0, SE: 0, SG: 0 }), null);
});

test('máquina de estados', () => {
  assert.ok(podeTransitar('EMITIDA', 'AGUARDANDO'));
  assert.ok(podeTransitar('AGUARDANDO', 'CHAMADA'));
  assert.ok(podeTransitar('CHAMADA', 'CHAMADA_NOVAMENTE'));
  assert.ok(podeTransitar('CHAMADA', 'EM_ATENDIMENTO'));
  assert.ok(podeTransitar('CHAMADA_NOVAMENTE', 'NAO_COMPARECEU'));
  assert.ok(podeTransitar('EM_ATENDIMENTO', 'ATENDIDA'));
  assert.ok(!podeTransitar('CHAMADA', 'NAO_COMPARECEU'));
  assert.ok(!podeTransitar('ATENDIDA', 'CHAMADA'));
  assert.ok(!podeTransitar('AGUARDANDO', 'EM_ATENDIMENTO'));
  assert.throws(() => validarTransicao('NAO_COMPARECEU', 'CHAMADA'));
});

test('expediente das 7h às 17h', () => {
  assert.ok(!dentroDoExpediente(new Date(2026, 11, 6, 6, 59)));
  assert.ok(dentroDoExpediente(new Date(2026, 11, 6, 7, 0)));
  assert.ok(dentroDoExpediente(new Date(2026, 11, 6, 16, 59)));
  assert.ok(!dentroDoExpediente(new Date(2026, 11, 6, 17, 0)));
  assert.ok(expedienteEncerrado(new Date(2026, 11, 6, 17, 0)));
  assert.ok(!expedienteEncerrado(new Date(2026, 11, 6, 16, 59)));
});

test('durações respeitam a especificação', () => {
  const rng = criarRng(7);
  for (let i = 0; i < 500; i++) {
    const sp = duracaoAtendimentoSegundos('SP', rng);
    const sg = duracaoAtendimentoSegundos('SG', rng);
    const se = duracaoAtendimentoSegundos('SE', rng);
    assert.ok(sp >= 600 && sp <= 1200);
    assert.ok(sg >= 120 && sg <= 480);
    assert.ok(se === 60 || se === 300);
  }
});

test('relatório: totais, tempos e campos em branco', () => {
  const linhas = [
    { numero: '261206-SP001', tipo: 'SP', estado: 'ATENDIDA', emitida_em: '2026-12-06 08:00:00', descartada_em: null, guiche_numero: 1, inicio_em: '2026-12-06 08:05:00', fim_em: '2026-12-06 08:15:00', atendente: 'Ana', chamada1_em: '2026-12-06 08:04:00', chamada2_em: null },
    { numero: '261206-SG001', tipo: 'SG', estado: 'NAO_COMPARECEU', emitida_em: '2026-12-06 08:01:00', descartada_em: null, guiche_numero: 2, inicio_em: null, fim_em: null, atendente: 'Ana', chamada1_em: '2026-12-06 08:10:00', chamada2_em: '2026-12-06 08:11:00' },
    { numero: '261206-SG002', tipo: 'SG', estado: 'AGUARDANDO', emitida_em: '2026-12-06 16:59:00', descartada_em: '2026-12-06 17:00:00', guiche_numero: null, inicio_em: null, fim_em: null, atendente: null, chamada1_em: null, chamada2_em: null },
  ];
  const r = calcularRelatorio(linhas);
  assert.equal(r.resumo.emitidas, 3);
  assert.equal(r.resumo.atendidas, 1);
  assert.deepEqual(r.resumo.emitidasPorTipo, { SP: 1, SG: 2, SE: 0 });
  assert.deepEqual(r.resumo.atendidasPorTipo, { SP: 1, SG: 0, SE: 0 });
  assert.equal(r.resumo.descartadasNoFimDoExpediente, 1);
  assert.equal(r.desempenho.tempoMedioAtendimentoMin, 10);
  assert.equal(r.desempenho.tempoMedioAtendimentoPorTipoMin.SG, null);
  assert.equal(r.detalhado[1].atendimentoEm, null);
  assert.equal(r.detalhado[1].guiche, null);
  assert.equal(r.detalhado[0].guiche, 1);
  assert.equal(r.auditoria.length, 2);
  assert.equal(r.auditoria[1].segundaChamadaEm, '2026-12-06 08:11:00');
});

test('simulação: regras de fila, 5% de ausência e coerência de horários', () => {
  const rng = criarRng(123);
  const todas = [];
  for (let d = 0; d < 40; d++) todas.push(...simularDia({ qtdSenhas: 80, guiches: 3, rng }));

  const chamadas = todas.filter((s) => s.chamada1Seg !== undefined);
  const ausentes = todas.filter((s) => s.estado === 'NAO_COMPARECEU').length;
  const taxa = ausentes / chamadas.length;
  assert.ok(taxa > 0.02 && taxa < 0.09, `taxa de ausência ${taxa}`);

  for (const s of todas) {
    if (s.estado === 'ATENDIDA') {
      assert.ok(s.emitidaSeg <= s.chamada1Seg);
      assert.ok(s.chamada1Seg <= s.inicioSeg && s.inicioSeg < s.fimSeg);
    }
    if (s.chamada1Seg !== undefined) assert.ok(s.chamada1Seg < 17 * 3600);
  }

  // Uma SP nunca fica esperando enquanto uma SG/SE posterior é chamada antes dela no mesmo instante:
  // dentro de um dia, a ordem de chamada de cada tipo respeita a ordem de emissão.
  const dia = simularDia({ qtdSenhas: 100, guiches: 2, rng: criarRng(5) });
  for (const tipo of ['SP', 'SG', 'SE']) {
    const chamadasTipo = dia.filter((s) => s.tipo === tipo && s.chamada1Seg !== undefined).sort((a, b) => a.chamada1Seg - b.chamada1Seg);
    for (let i = 1; i < chamadasTipo.length; i++) {
      assert.ok(chamadasTipo[i].sequencia > chamadasTipo[i - 1].sequencia, 'FIFO por tipo');
    }
  }
});
