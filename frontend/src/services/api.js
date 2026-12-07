// Camada de comunicação com o backend (API REST + JSON).
const BASE = import.meta.env.VITE_API_URL || '/api';
const CHAVE_TOKEN = 'nt_token';

export class ApiError extends Error {
  constructor(mensagem, status = 0, indisponivel = false) {
    super(mensagem);
    this.status = status;
    // true quando o backend ou o banco estão fora do ar (sem resposta, 502, 503 ou 504)
    this.indisponivel = indisponivel;
  }
}

export const guardarToken = (token) => localStorage.setItem(CHAVE_TOKEN, token);
export const lerToken = () => localStorage.getItem(CHAVE_TOKEN);
export const limparToken = () => localStorage.removeItem(CHAVE_TOKEN);

async function requisicao(caminho, { metodo = 'GET', corpo, autenticado = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = lerToken();
  if (autenticado && token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ApiError('Sem conexão com o servidor.', 0, true);
  }

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    /* resposta sem corpo JSON (ex.: proxy sem backend) */
  }

  if (!resposta.ok) {
    const indisponivel = [502, 503, 504].includes(resposta.status);
    if (resposta.status === 401 && autenticado) {
      limparToken();
      window.dispatchEvent(new Event('nt:sessao-expirada'));
    }
    throw new ApiError(
      dados?.erro ?? (indisponivel ? 'Sistema temporariamente indisponível.' : 'Erro inesperado.'),
      resposta.status,
      indisponivel
    );
  }
  return dados;
}

const get = (c, autenticado = false) => requisicao(c, { autenticado });
const post = (c, corpo, autenticado = true) => requisicao(c, { metodo: 'POST', corpo: corpo ?? {}, autenticado });

export const api = {
  saude: () => get('/saude'),
  emitirSenha: (tipo) => post('/senhas', { tipo }, false),
  painel: () => get('/painel'),

  login: (login, senha) => post('/login', { login, senha }, false),
  eu: () => get('/me', true),

  fila: () => get('/fila', true),
  guiches: (todos = false) => get(`/guiches${todos ? '?todos=1' : ''}`, true),
  criarGuiche: (numero) => post('/guiches', { numero }),
  alterarGuiche: (id, ativo) => requisicao(`/guiches/${id}`, { metodo: 'PATCH', corpo: { ativo }, autenticado: true }),

  atendimentosAtuais: () => get('/atendimentos/atuais', true),
  chamarProxima: (guiche) => post('/atendimentos/chamar', { guiche }),
  chamarNovamente: (id) => post(`/atendimentos/${id}/chamar-novamente`),
  iniciar: (id) => post(`/atendimentos/${id}/iniciar`),
  finalizar: (id) => post(`/atendimentos/${id}/finalizar`),
  naoCompareceu: (id) => post(`/atendimentos/${id}/nao-compareceu`),

  relatorioDiario: (data) => get(`/relatorios/diario?data=${encodeURIComponent(data)}`, true),
  relatorioMensal: (mes) => get(`/relatorios/mensal?mes=${encodeURIComponent(mes)}`, true),
};
