export const NOMES_TIPO = {
  SP: 'Prioritária',
  SG: 'Geral',
  SE: 'Retirada de Exames',
};

export const NOMES_ESTADO = {
  EMITIDA: 'EMITIDA',
  AGUARDANDO: 'AGUARDANDO',
  CHAMADA: 'CHAMADA',
  CHAMADA_NOVAMENTE: 'CHAMADA_NOVAMENTE',
  EM_ATENDIMENTO: 'EM_ATENDIMENTO',
  ATENDIDA: 'ATENDIDA',
  NAO_COMPARECEU: 'NÃO_COMPARECEU',
};

export const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const mesAtualISO = () => hojeISO().slice(0, 7);

// '2026-12-06 08:05:00' -> '06/12/2026 08:05:00'
export function formatarDataHora(texto) {
  if (!texto) return '';
  const [data, hora] = texto.split(' ');
  const [a, m, d] = data.split('-');
  return `${d}/${m}/${a} ${hora ?? ''}`.trim();
}

export function formatarHora(texto) {
  return texto ? texto.split(' ')[1] ?? '' : '';
}

export const formatarMinutos = (min) => (min === null || min === undefined ? '—' : `${String(min).replace('.', ',')} min`);
export const formatarPercentual = (p) => (p === null || p === undefined ? '—' : `${String(p).replace('.', ',')}%`);
