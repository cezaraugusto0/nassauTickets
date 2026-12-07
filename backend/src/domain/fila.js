// Regra de prioridade: [SP] -> [SE|SG] -> [SP] -> [SE|SG]
// - Depois de uma SP, tenta SE, depois SG, e por último SP (caso as outras filas estejam vazias).
// - Depois de SE ou SG (ou no início do dia), tenta SP, depois SE, depois SG.
// - Qualquer guichê pode atender qualquer tipo.

export function escolherProximoTipo(ultimoTipo, disponiveis) {
  const ordem = ultimoTipo === 'SP' ? ['SE', 'SG', 'SP'] : ['SP', 'SE', 'SG'];
  return ordem.find((tipo) => (disponiveis[tipo] ?? 0) > 0) ?? null;
}
