// Máquina de estados das senhas.
// Fluxo normal: EMITIDA -> AGUARDANDO -> CHAMADA -> CHAMADA_NOVAMENTE -> EM_ATENDIMENTO -> ATENDIDA
// Atalho permitido: CHAMADA -> EM_ATENDIMENTO (cliente compareceu na primeira chamada)
// Fim alternativo: CHAMADA_NOVAMENTE -> NAO_COMPARECEU (NÃO_COMPARECEU na especificação)

export const ESTADOS = Object.freeze({
  EMITIDA: 'EMITIDA',
  AGUARDANDO: 'AGUARDANDO',
  CHAMADA: 'CHAMADA',
  CHAMADA_NOVAMENTE: 'CHAMADA_NOVAMENTE',
  EM_ATENDIMENTO: 'EM_ATENDIMENTO',
  ATENDIDA: 'ATENDIDA',
  NAO_COMPARECEU: 'NAO_COMPARECEU',
});

const TRANSICOES = {
  EMITIDA: ['AGUARDANDO'],
  AGUARDANDO: ['CHAMADA'],
  CHAMADA: ['CHAMADA_NOVAMENTE', 'EM_ATENDIMENTO'],
  CHAMADA_NOVAMENTE: ['EM_ATENDIMENTO', 'NAO_COMPARECEU'],
  EM_ATENDIMENTO: ['ATENDIDA'],
  ATENDIDA: [],
  NAO_COMPARECEU: [],
};

export const ESTADOS_ATIVOS = ['CHAMADA', 'CHAMADA_NOVAMENTE', 'EM_ATENDIMENTO'];

export function podeTransitar(de, para) {
  return Boolean(TRANSICOES[de]?.includes(para));
}

export function validarTransicao(de, para) {
  if (!podeTransitar(de, para)) {
    throw new Error(`Transição inválida: ${de} -> ${para}`);
  }
}
