// Numeração das senhas: YYMMDD-PPSQ
// YY ano (2 dígitos), MM mês, DD dia, PP tipo (SP, SG, SE), SQ sequência (3 dígitos, reinício diário)

export const TIPOS = Object.freeze(['SP', 'SG', 'SE']);

const dois = (n) => String(n).padStart(2, '0');

export function formatarNumero(data, tipo, sequencia) {
  if (!TIPOS.includes(tipo)) throw new Error(`Tipo de senha inválido: ${tipo}`);
  if (!Number.isInteger(sequencia) || sequencia < 1) throw new Error('Sequência inválida');
  const yy = dois(data.getFullYear() % 100);
  const mm = dois(data.getMonth() + 1);
  const dd = dois(data.getDate());
  return `${yy}${mm}${dd}-${tipo}${String(sequencia).padStart(3, '0')}`;
}

// 'YYYY-MM-DD' local
export function dataISO(data = new Date()) {
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

// 'YYYY-MM-DD HH:mm:ss' local (formato DATETIME do MySQL)
export function dataHoraSQL(data = new Date()) {
  return `${dataISO(data)} ${dois(data.getHours())}:${dois(data.getMinutes())}:${dois(data.getSeconds())}`;
}
