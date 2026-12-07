// Cálculo dos relatórios a partir das linhas (senha + atendimento + chamadas).
import { TIPOS } from './numeracao.js';

const paraMs = (s) => (s ? new Date(String(s).replace(' ', 'T')).getTime() : null);
const media = (valores) => (valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null);
const emMinutos = (ms) => (ms === null ? null : Math.round((ms / 60000) * 100) / 100);

function contarPorTipo(linhas) {
  const r = { SP: 0, SG: 0, SE: 0 };
  for (const l of linhas) r[l.tipo] += 1;
  return r;
}

export function calcularRelatorio(linhas) {
  const atendidas = linhas.filter((l) => l.estado === 'ATENDIDA');
  const naoCompareceu = linhas.filter((l) => l.estado === 'NAO_COMPARECEU');
  const descartadas = linhas.filter((l) => l.descartada_em);

  const duracoes = (lista) =>
    lista
      .filter((l) => l.inicio_em && l.fim_em)
      .map((l) => paraMs(l.fim_em) - paraMs(l.inicio_em));

  const esperas = linhas
    .filter((l) => l.chamada1_em)
    .map((l) => paraMs(l.chamada1_em) - paraMs(l.emitida_em));

  const tempoMedioPorTipo = {};
  for (const t of TIPOS) {
    tempoMedioPorTipo[t] = emMinutos(media(duracoes(atendidas.filter((l) => l.tipo === t))));
  }

  const emitidas = linhas.length;

  return {
    resumo: {
      emitidas,
      atendidas: atendidas.length,
      naoCompareceu: naoCompareceu.length,
      descartadasNoFimDoExpediente: descartadas.length,
      emitidasPorTipo: contarPorTipo(linhas),
      atendidasPorTipo: contarPorTipo(atendidas),
    },
    desempenho: {
      tempoMedioAtendimentoMin: emMinutos(media(duracoes(atendidas))),
      tempoMedioAtendimentoPorTipoMin: tempoMedioPorTipo,
      tempoMedioEsperaMin: emMinutos(media(esperas)),
      taxaAtendimentoPct: emitidas ? Math.round((atendidas.length / emitidas) * 1000) / 10 : null,
      taxaNaoComparecimentoPct: emitidas ? Math.round((naoCompareceu.length / emitidas) * 1000) / 10 : null,
    },
    // Campos de atendimento ficam em branco para senhas que não chegaram a ser atendidas.
    detalhado: linhas.map((l) => ({
      numero: l.numero,
      tipo: l.tipo,
      estado: l.estado,
      emitidaEm: l.emitida_em,
      atendimentoEm: l.inicio_em ?? null,
      guiche: l.inicio_em ? l.guiche_numero : null,
    })),
    auditoria: linhas
      .filter((l) => l.atendente)
      .map((l) => ({
        atendente: l.atendente,
        guiche: l.guiche_numero,
        senha: l.numero,
        primeiraChamadaEm: l.chamada1_em ?? null,
        segundaChamadaEm: l.chamada2_em ?? null,
        inicioAtendimentoEm: l.inicio_em ?? null,
        fimAtendimentoEm: l.fim_em ?? null,
      })),
  };
}
