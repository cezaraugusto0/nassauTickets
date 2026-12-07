import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import Cabecalho from '../components/Cabecalho.jsx';
import CartaoSenha from '../components/CartaoSenha.jsx';
import AvisoIndisponivel from '../components/AvisoIndisponivel.jsx';
import { NOMES_ESTADO } from '../utils/formatar.js';

const CHAVE_GUICHE = 'nt_guiche';

export default function Atendente() {
  const [guiche, setGuiche] = useState(() => Number(localStorage.getItem(CHAVE_GUICHE)) || '');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const buscarGuiches = useCallback(() => api.guiches(), []);
  const buscarFila = useCallback(() => api.fila(), []);
  const buscarAtuais = useCallback(() => api.atendimentosAtuais(), []);

  const guiches = usePolling(buscarGuiches, 30000);
  const fila = usePolling(buscarFila, 3000);
  const atuais = usePolling(buscarAtuais, 3000);

  const indisponivel = [guiches, fila, atuais].some((p) => p.erro?.indisponivel);
  const atual = guiche ? atuais.dados?.find((a) => a.guiche === Number(guiche)) : null;

  useEffect(() => {
    if (guiche) localStorage.setItem(CHAVE_GUICHE, String(guiche));
  }, [guiche]);

  async function executar(acao, textoSucesso) {
    setMensagem(null);
    setOcupado(true);
    try {
      await acao();
      if (textoSucesso) setMensagem({ tipo: 'ok', texto: textoSucesso });
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    } finally {
      setOcupado(false);
      atuais.recarregar();
      fila.recarregar();
    }
  }

  const aoChamarProxima = () => executar(() => api.chamarProxima(Number(guiche)));
  const aoChamarNovamente = () => executar(() => api.chamarNovamente(atual.id), 'Senha chamada novamente (última chamada).');
  const aoIniciar = () => executar(() => api.iniciar(atual.id), 'Atendimento iniciado.');
  const aoFinalizar = () => executar(() => api.finalizar(atual.id), 'Atendimento finalizado.');
  const aoNaoCompareceu = () => executar(() => api.naoCompareceu(atual.id), 'Registrado: cliente não compareceu.');

  const totalNaFila = fila.dados ? fila.dados.SP + fila.dados.SG + fila.dados.SE : 0;

  return (
    <>
      <Cabecalho titulo="Atendimento" />
      <main className="pagina">
        {indisponivel && <AvisoIndisponivel ultimaAtualizacao={atuais.atualizadoEm} />}

        <section className="bloco" aria-labelledby="titulo-guiche">
          <h2 id="titulo-guiche">Meu guichê</h2>
          <label htmlFor="guiche" className="visualmente-oculto">
            Guichê
          </label>
          <select id="guiche" value={guiche} onChange={(e) => setGuiche(Number(e.target.value) || '')}>
            <option value="">Selecione o guichê</option>
            {(guiches.dados ?? []).map((g) => (
              <option key={g.id} value={g.numero}>
                Guichê {g.numero}
              </option>
            ))}
          </select>
        </section>

        <section className="bloco" aria-labelledby="titulo-fila">
          <h2 id="titulo-fila">Fila de espera</h2>
          {fila.dados ? (
            <ul className="fila-resumo">
              <li>
                <strong>{fila.dados.SP}</strong> Prioritárias (SP)
              </li>
              <li>
                <strong>{fila.dados.SE}</strong> Exames (SE)
              </li>
              <li>
                <strong>{fila.dados.SG}</strong> Gerais (SG)
              </li>
            </ul>
          ) : (
            <p className="discreto">Carregando…</p>
          )}
        </section>

        <section className="bloco" aria-labelledby="titulo-atual" aria-live="polite">
          <h2 id="titulo-atual">Atendimento atual</h2>
          {!guiche && <p>Selecione o guichê para começar.</p>}

          {guiche && !atual && (
            <>
              <p>Nenhuma senha em atendimento neste guichê.</p>
              <button type="button" className="botao grande" disabled={ocupado || totalNaFila === 0 || indisponivel} onClick={aoChamarProxima}>
                Chamar próxima senha
              </button>
              {totalNaFila === 0 && <p className="discreto">Não há senhas aguardando.</p>}
            </>
          )}

          {atual && (
            <>
              <CartaoSenha senha={atual} destaque />
              <p>
                Situação: <strong>{NOMES_ESTADO[atual.estado]}</strong>
              </p>
              <div className="acoes">
                {atual.estado === 'EM_ATENDIMENTO' ? (
                  <button type="button" className="botao grande" disabled={ocupado} onClick={aoFinalizar}>
                    Finalizar atendimento
                  </button>
                ) : (
                  <>
                    <button type="button" className="botao grande" disabled={ocupado} onClick={aoIniciar}>
                      Iniciar atendimento
                    </button>
                    {atual.estado === 'CHAMADA' && (
                      <button type="button" className="botao secundario grande" disabled={ocupado} onClick={aoChamarNovamente}>
                        Chamar novamente
                      </button>
                    )}
                    {atual.estado === 'CHAMADA_NOVAMENTE' && (
                      <button type="button" className="botao perigo grande" disabled={ocupado} onClick={aoNaoCompareceu}>
                        Não compareceu
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </section>

        {mensagem && (
          <div className={`aviso ${mensagem.tipo === 'erro' ? 'aviso-erro' : 'aviso-ok'}`} role={mensagem.tipo === 'erro' ? 'alert' : 'status'}>
            {mensagem.texto}
          </div>
        )}
      </main>
    </>
  );
}
