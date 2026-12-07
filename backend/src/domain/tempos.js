// Tempo médio (TM) de atendimento por tipo, conforme a especificação (usado na simulação):
// SP: 15 min, variando aleatoriamente 5 min para mais ou para menos (distribuição uniforme)
// SG: 5 min, variando 3 min para mais ou para menos (distribuição uniforme)
// SE: 1 min em 95% dos atendimentos e 5 min em 5%

export function duracaoAtendimentoSegundos(tipo, rng = Math.random) {
  switch (tipo) {
    case 'SP':
      return Math.round((15 + (rng() * 10 - 5)) * 60);
    case 'SG':
      return Math.round((5 + (rng() * 6 - 3)) * 60);
    case 'SE':
      return (rng() < 0.95 ? 1 : 5) * 60;
    default:
      throw new Error(`Tipo inválido: ${tipo}`);
  }
}
