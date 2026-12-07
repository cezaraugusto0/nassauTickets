// Expediente: das 7h às 17h (horas cheias configuráveis).
export function dentroDoExpediente(agora = new Date(), inicio = 7, fim = 17) {
  const h = agora.getHours();
  return h >= inicio && h < fim;
}

// Após o fim do expediente as senhas que continuam na fila são descartadas.
export function expedienteEncerrado(agora = new Date(), fim = 17) {
  return agora.getHours() >= fim;
}
