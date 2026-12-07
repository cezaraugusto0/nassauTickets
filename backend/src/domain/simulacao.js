// Simulação de um dia de atendimento (dados de demonstração para os relatórios).
// Usa as mesmas regras de fila e os tempos da especificação, ~5% de não comparecimento.
import { escolherProximoTipo } from './fila.js';
import { duracaoAtendimentoSegundos } from './tempos.js';

export function criarRng(semente = 1) {
  let a = semente >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const H = 3600;

export function simularDia({ qtdSenhas = 80, guiches = 3, rng = Math.random, inicioH = 7, fimH = 17 } = {}) {
  const chegadas = [];
  for (let i = 0; i < qtdSenhas; i++) {
    const r = rng();
    const tipo = r < 0.2 ? 'SP' : r < 0.75 ? 'SG' : 'SE';
    chegadas.push({ tipo, emitidaSeg: Math.round(inicioH * H + rng() * (fimH * H - 1800 - inicioH * H)) });
  }
  chegadas.sort((a, b) => a.emitidaSeg - b.emitidaSeg);

  const seq = { SP: 0, SG: 0, SE: 0 };
  const senhas = chegadas.map((c) => ({ ...c, sequencia: ++seq[c.tipo], estado: 'AGUARDANDO' }));

  const livreEm = Array.from({ length: guiches }, () => inicioH * H);
  let ultimoTipo = null;

  for (;;) {
    let g = 0;
    for (let i = 1; i < guiches; i++) if (livreEm[i] < livreEm[g]) g = i;
    let t = livreEm[g];

    let pendentes = senhas.filter((s) => s.estado === 'AGUARDANDO');
    if (!pendentes.length) break;
    if (!pendentes.some((s) => s.emitidaSeg <= t)) {
      t = Math.min(...pendentes.map((s) => s.emitidaSeg));
    }
    if (t >= fimH * H) break;

    const disponiveis = { SP: 0, SG: 0, SE: 0 };
    for (const s of pendentes) if (s.emitidaSeg <= t) disponiveis[s.tipo]++;
    const tipo = escolherProximoTipo(ultimoTipo, disponiveis);
    const senha = pendentes.find((s) => s.tipo === tipo && s.emitidaSeg <= t);
    ultimoTipo = tipo;

    senha.guiche = g + 1;
    senha.chamada1Seg = t;
    if (rng() < 0.05) {
      senha.chamada2Seg = t + 60;
      senha.estado = 'NAO_COMPARECEU';
      livreEm[g] = t + 120;
    } else {
      senha.inicioSeg = t + 30;
      senha.fimSeg = senha.inicioSeg + duracaoAtendimentoSegundos(tipo, rng);
      senha.estado = 'ATENDIDA';
      livreEm[g] = senha.fimSeg;
    }
  }

  for (const s of senhas) {
    if (s.estado === 'AGUARDANDO') s.descartadaSeg = fimH * H;
  }
  return senhas;
}
