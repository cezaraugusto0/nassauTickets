// Áudio das chamadas (Web Speech API do navegador).
const NOME_FALADO = {
  SP: 'prioritária',
  SG: 'geral',
  SE: 'retirada de exames',
};

export function vozDisponivel() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// Ex.: "Senha prioritária, S P, zero zero um. Guichê 3."  /  "Última chamada. Senha geral..."
export function montarFrase({ tipo, sequencia, guiche, ultimaChamada }) {
  const digitos = String(sequencia).padStart(3, '0').split('').join(' ');
  const base = `Senha ${NOME_FALADO[tipo]}, ${tipo.split('').join(' ')}, ${digitos}. Guichê ${guiche}.`;
  return ultimaChamada ? `Última chamada. ${base}` : base;
}

export function falar(chamada) {
  if (!vozDisponivel()) return false;
  window.speechSynthesis.cancel();
  const fala = new SpeechSynthesisUtterance(montarFrase(chamada));
  fala.lang = 'pt-BR';
  fala.rate = 0.9;
  window.speechSynthesis.speak(fala);
  return true;
}
