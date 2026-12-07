import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import AvisoIndisponivel from '../components/AvisoIndisponivel.jsx';
import CartaoSenha from '../components/CartaoSenha.jsx';
import { formatarHora } from '../utils/formatar.js';

const OPCOES = [
  { tipo: 'SP', rotulo: 'Prioritária', detalhe: 'Idosos, gestantes, pessoas com deficiência' },
  { tipo: 'SG', rotulo: 'Geral', detalhe: 'Atendimento geral' },
  { tipo: 'SE', rotulo: 'Retirada de Exames', detalhe: 'Retirar resultados de exames' },
];

const SEGUNDOS_PARA_VOLTAR = 15;

export default function Totem() {
  const [emitida, setEmitida] = useState(null);
  const [emitindo, setEmitindo] = useState(false);
  const [erro, setErro] = useState(null);
  const [restante, setRestante] = useState(0);

  const buscarSaude = useCallback(() => api.saude(), []);
  const saude = usePolling(buscarSaude, 10000);
  const indisponivel = Boolean(saude.erro?.indisponivel);
  const foraDoExpediente = saude.dados?.expediente && !saude.dados.expediente.aberto;

  // Depois de emitir, volta sozinho para a tela inicial do totem.
  useEffect(() => {
    if (!emitida) return undefined;
    const id = setInterval(() => setRestante((r) => Math.max(r - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [emitida]);

  useEffect(() => {
    if (emitida && restante === 0) setEmitida(null);
  }, [emitida, restante]);

  async function emitir(tipo) {
    setErro(null);
    setEmitindo(true);
    try {
      const senha = await api.emitirSenha(tipo);
      setRestante(SEGUNDOS_PARA_VOLTAR);
      setEmitida(senha);
    } catch (e) {
      setErro(e.indisponivel ? 'Sistema indisponível no momento. Procure a recepção.' : e.message);
    } finally {
      setEmitindo(false);
    }
  }

  if (emitida) {
    return (
      <main className="pagina totem">
        <h1>Sua senha</h1>
        <div role="status" aria-live="polite">
          <CartaoSenha senha={emitida} destaque />
          <p className="subtitulo">
            Emitida às {formatarHora(emitida.emitidaEm)}. Aguarde ser chamado no painel.
          </p>
        </div>
        <div className="acoes">
          <button type="button" className="botao" onClick={() => window.print()}>
            Imprimir senha
          </button>
          <button type="button" className="botao secundario" onClick={() => setEmitida(null)}>
            Nova senha
          </button>
        </div>
        <p className="discreto">Esta tela volta ao início em {restante} s.</p>
      </main>
    );
  }

  const bloqueado = emitindo || indisponivel || foraDoExpediente;

  return (
    <main className="pagina totem">
      <h1>Retire sua senha</h1>
      <p className="subtitulo">Toque na opção desejada. Nenhum dado pessoal é solicitado.</p>

      {indisponivel && <AvisoIndisponivel mensagem="Sistema indisponível no momento. Procure a recepção." />}
      {foraDoExpediente && (
        <div className="aviso" role="status">
          Fora do horário de atendimento ({saude.dados.expediente.inicio}h às {saude.dados.expediente.fim}h).
        </div>
      )}
      {erro && (
        <div className="aviso aviso-erro" role="alert">
          {erro}
        </div>
      )}

      <div className="botoes-totem">
        {OPCOES.map((o) => (
          <button
            key={o.tipo}
            type="button"
            className={`botao-totem tipo-${o.tipo}`}
            disabled={bloqueado}
            onClick={() => emitir(o.tipo)}
            aria-label={`Senha ${o.rotulo}. ${o.detalhe}`}
          >
            <span className="botao-sigla">{o.tipo}</span>
            <span className="botao-rotulo">{o.rotulo}</span>
            <span className="botao-detalhe">{o.detalhe}</span>
          </button>
        ))}
      </div>
      <p className="discreto">
        <Link to="/">Voltar ao início</Link>
      </p>
    </main>
  );
}
