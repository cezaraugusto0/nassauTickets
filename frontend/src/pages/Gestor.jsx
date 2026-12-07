import { useState } from 'react';
import Cabecalho from '../components/Cabecalho.jsx';
import RelatorioView from '../components/RelatorioView.jsx';
import GuichesAdmin from '../components/GuichesAdmin.jsx';

export default function Gestor() {
  const [aba, setAba] = useState('relatorios');
  return (
    <>
      <Cabecalho titulo="Gestor" />
      <main className="pagina larga">
        <div role="tablist" aria-label="Seções do gestor" className="abas">
          <button type="button" role="tab" aria-selected={aba === 'relatorios'} className={aba === 'relatorios' ? 'ativa' : ''} onClick={() => setAba('relatorios')}>
            Relatórios
          </button>
          <button type="button" role="tab" aria-selected={aba === 'guiches'} className={aba === 'guiches' ? 'ativa' : ''} onClick={() => setAba('guiches')}>
            Guichês
          </button>
        </div>
        {aba === 'relatorios' ? <RelatorioView /> : <GuichesAdmin />}
      </main>
    </>
  );
}
