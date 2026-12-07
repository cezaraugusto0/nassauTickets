import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import { falar, vozDisponivel } from '../utils/voz.js';
import AvisoIndisponivel from '../components/AvisoIndisponivel.jsx';
import { formatarHora } from '../utils/formatar.js';

export default function Painel() {
  const [audioAtivo, setAudioAtivo] = useState(false);
  const [agora, setAgora] = useState(new Date());
  const ultimoEventoFalado = useRef(null);

  const buscar = useCallback(() => api.painel(), []);
  const { dados, erro, carregando, atualizadoEm } = usePolling(buscar, 2000);

  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Fala a chamada sempre que surge um evento novo (inclusive "Chamar novamente").
  const evento = dados?.ultimoEvento ?? null;
  useEffect(() => {
    if (!evento) return;
    if (ultimoEventoFalado.current === null) {
      ultimoEventoFalado.current = evento.eventoId; // primeira carga: não fala o que já havia
      return;
    }
    if (evento.eventoId !== ultimoEventoFalado.current) {
      ultimoEventoFalado.current = evento.eventoId;
      if (audioAtivo) falar(evento);
    }
  }, [evento, audioAtivo]);

  const ultimas = dados?.ultimas ?? [];
  const [atual, ...anteriores] = ultimas;

  return (
    <main className="painel">
      <header className="painel-topo">
        <h1>Painel de chamadas</h1>
        <div className="painel-controles">
          <time dateTime={agora.toISOString()}>{agora.toLocaleTimeString('pt-BR')}</time>
          {vozDisponivel() && (
            <button type="button" className="botao secundario" aria-pressed={audioAtivo} onClick={() => setAudioAtivo((a) => !a)}>
              {audioAtivo ? 'Áudio ativado' : 'Ativar áudio'}
            </button>
          )}
        </div>
      </header>

      {erro?.indisponivel && <AvisoIndisponivel ultimaAtualizacao={atualizadoEm} />}

      {carregando && !dados && <p className="painel-vazio">Conectando ao sistema…</p>}
      {!carregando && !dados && !erro?.indisponivel && erro && <p className="painel-vazio">{erro.message}</p>}
      {dados && dados.expedienteAberto === false && <p className="painel-aviso">Atendimento encerrado no momento.</p>}

      {dados && !atual && <p className="painel-vazio">Aguardando a primeira chamada…</p>}

      {atual && (
        <section className="painel-atual" aria-live="assertive" aria-label="Senha chamada agora">
          {atual.ultimaChamada && <span className="selo-ultima">Última chamada</span>}
          <span className="painel-senha">{atual.numero}</span>
          <span className="painel-guiche">Guichê {atual.guiche}</span>
          <span className="painel-tipo">{atual.tipoNome}</span>
        </section>
      )}

      {anteriores.length > 0 && (
        <section aria-label="Últimas senhas chamadas">
          <h2>Anteriores</h2>
          <ol className="painel-lista">
            {anteriores.map((s) => (
              <li key={s.eventoId}>
                <span className="painel-lista-senha">{s.numero}</span>
                <span>Guichê {s.guiche}</span>
                <span className="discreto">{formatarHora(s.chamadoEm)}</span>
                {s.ultimaChamada && <span className="selo-ultima pequeno">Última chamada</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
