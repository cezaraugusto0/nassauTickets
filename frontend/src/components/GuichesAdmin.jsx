import { useCallback, useState } from 'react';
import { api } from '../services/api.js';
import { usePolling } from '../hooks/usePolling.js';
import AvisoIndisponivel from './AvisoIndisponivel.jsx';

export default function GuichesAdmin() {
  const [numero, setNumero] = useState('');
  const [mensagem, setMensagem] = useState(null);

  const buscar = useCallback(() => api.guiches(true), []);
  const { dados, erro, recarregar } = usePolling(buscar, 15000);

  async function adicionar(evento) {
    evento.preventDefault();
    setMensagem(null);
    try {
      await api.criarGuiche(Number(numero));
      setNumero('');
      setMensagem({ tipo: 'ok', texto: 'Guichê cadastrado.' });
      recarregar();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  async function alternar(guiche) {
    setMensagem(null);
    try {
      await api.alterarGuiche(guiche.id, !guiche.ativo);
      recarregar();
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e.message });
    }
  }

  return (
    <section aria-labelledby="titulo-guiches">
      <h2 id="titulo-guiches">Cadastro de guichês</h2>
      {erro?.indisponivel && <AvisoIndisponivel />}

      <form onSubmit={adicionar} className="formulario em-linha">
        <label htmlFor="novo-guiche">Número do novo guichê</label>
        <input id="novo-guiche" type="number" min="1" max="99" value={numero} onChange={(e) => setNumero(e.target.value)} required />
        <button type="submit" className="botao">
          Adicionar
        </button>
      </form>

      {mensagem && (
        <div className={`aviso ${mensagem.tipo === 'erro' ? 'aviso-erro' : 'aviso-ok'}`} role={mensagem.tipo === 'erro' ? 'alert' : 'status'}>
          {mensagem.texto}
        </div>
      )}

      <table className="tabela">
        <caption className="visualmente-oculto">Guichês cadastrados</caption>
        <thead>
          <tr>
            <th scope="col">Guichê</th>
            <th scope="col">Situação</th>
            <th scope="col">Ação</th>
          </tr>
        </thead>
        <tbody>
          {(dados ?? []).map((g) => (
            <tr key={g.id}>
              <td>{g.numero}</td>
              <td>{g.ativo ? 'Ativo' : 'Inativo'}</td>
              <td>
                <button type="button" className="botao secundario" onClick={() => alternar(g)}>
                  {g.ativo ? 'Desativar' : 'Ativar'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
