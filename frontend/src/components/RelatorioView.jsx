import { useState } from 'react';
import { api } from '../services/api.js';
import AvisoIndisponivel from './AvisoIndisponivel.jsx';
import {
  NOMES_ESTADO,
  formatarDataHora,
  formatarMinutos,
  formatarPercentual,
  hojeISO,
  mesAtualISO,
} from '../utils/formatar.js';

function Indicador({ rotulo, valor }) {
  return (
    <div className="indicador">
      <span className="indicador-valor">{valor}</span>
      <span className="indicador-rotulo">{rotulo}</span>
    </div>
  );
}

export default function RelatorioView() {
  const [modo, setModo] = useState('diario');
  const [data, setData] = useState(hojeISO());
  const [mes, setMes] = useState(mesAtualISO());
  const [relatorio, setRelatorio] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  async function gerar(evento) {
    evento.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      setRelatorio(modo === 'diario' ? await api.relatorioDiario(data) : await api.relatorioMensal(mes));
    } catch (e) {
      setRelatorio(null);
      setErro(e);
    } finally {
      setCarregando(false);
    }
  }

  const r = relatorio;

  return (
    <section aria-labelledby="titulo-relatorios">
      <h2 id="titulo-relatorios">Relatórios</h2>

      <form onSubmit={gerar} className="formulario em-linha">
        <label htmlFor="modo">Tipo</label>
        <select id="modo" value={modo} onChange={(e) => setModo(e.target.value)}>
          <option value="diario">Diário</option>
          <option value="mensal">Mensal</option>
        </select>

        {modo === 'diario' ? (
          <>
            <label htmlFor="data">Data</label>
            <input id="data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
          </>
        ) : (
          <>
            <label htmlFor="mes">Mês</label>
            <input id="mes" type="month" value={mes} onChange={(e) => setMes(e.target.value)} required />
          </>
        )}
        <button type="submit" className="botao" disabled={carregando}>
          {carregando ? 'Gerando…' : 'Gerar relatório'}
        </button>
        {r && (
          <button type="button" className="botao secundario" onClick={() => window.print()}>
            Imprimir
          </button>
        )}
      </form>

      {erro && (erro.indisponivel ? <AvisoIndisponivel /> : <div className="aviso aviso-erro" role="alert">{erro.message}</div>)}

      {r && (
        <div className="relatorio">
          <p className="discreto">
            Período: {r.periodo.inicio} a {r.periodo.fim}
          </p>

          <h3>Resumo</h3>
          <div className="indicadores">
            <Indicador rotulo="Senhas emitidas" valor={r.resumo.emitidas} />
            <Indicador rotulo="Senhas atendidas" valor={r.resumo.atendidas} />
            <Indicador rotulo="Não compareceram" valor={r.resumo.naoCompareceu} />
            <Indicador rotulo="Descartadas no fim do expediente" valor={r.resumo.descartadasNoFimDoExpediente} />
          </div>

          <table className="tabela">
            <caption>Senhas por prioridade</caption>
            <thead>
              <tr>
                <th scope="col">Tipo</th>
                <th scope="col">Emitidas</th>
                <th scope="col">Atendidas</th>
                <th scope="col">Tempo médio de atendimento</th>
              </tr>
            </thead>
            <tbody>
              {['SP', 'SE', 'SG'].map((t) => (
                <tr key={t}>
                  <th scope="row">{t}</th>
                  <td>{r.resumo.emitidasPorTipo[t]}</td>
                  <td>{r.resumo.atendidasPorTipo[t]}</td>
                  <td>{formatarMinutos(r.desempenho.tempoMedioAtendimentoPorTipoMin[t])}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Desempenho</h3>
          <div className="indicadores">
            <Indicador rotulo="Tempo médio de atendimento (TM)" valor={formatarMinutos(r.desempenho.tempoMedioAtendimentoMin)} />
            <Indicador rotulo="Tempo médio de espera" valor={formatarMinutos(r.desempenho.tempoMedioEsperaMin)} />
            <Indicador rotulo="Taxa de atendimento" valor={formatarPercentual(r.desempenho.taxaAtendimentoPct)} />
            <Indicador rotulo="Taxa de não comparecimento" valor={formatarPercentual(r.desempenho.taxaNaoComparecimentoPct)} />
          </div>

          <h3>Relatório detalhado das senhas</h3>
          <div className="rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th scope="col">Senha</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Situação</th>
                  <th scope="col">Emissão</th>
                  <th scope="col">Atendimento</th>
                  <th scope="col">Guichê</th>
                </tr>
              </thead>
              <tbody>
                {r.detalhado.map((l) => (
                  <tr key={l.numero}>
                    <td>{l.numero}</td>
                    <td>{l.tipo}</td>
                    <td>{NOMES_ESTADO[l.estado]}</td>
                    <td>{formatarDataHora(l.emitidaEm)}</td>
                    <td>{formatarDataHora(l.atendimentoEm)}</td>
                    <td>{l.guiche ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>Relatório de auditoria</h3>
          <div className="rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th scope="col">Atendente</th>
                  <th scope="col">Guichê</th>
                  <th scope="col">Senha</th>
                  <th scope="col">1ª chamada</th>
                  <th scope="col">2ª chamada</th>
                  <th scope="col">Início</th>
                  <th scope="col">Fim</th>
                </tr>
              </thead>
              <tbody>
                {r.auditoria.map((a) => (
                  <tr key={a.senha}>
                    <td>{a.atendente}</td>
                    <td>{a.guiche}</td>
                    <td>{a.senha}</td>
                    <td>{formatarDataHora(a.primeiraChamadaEm)}</td>
                    <td>{formatarDataHora(a.segundaChamadaEm)}</td>
                    <td>{formatarDataHora(a.inicioAtendimentoEm)}</td>
                    <td>{formatarDataHora(a.fimAtendimentoEm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
