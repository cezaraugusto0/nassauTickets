import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const TELAS = [
  { para: '/totem', titulo: 'Totem', texto: 'Emitir uma senha (cliente).' },
  { para: '/painel', titulo: 'Painel de chamadas', texto: 'Acompanhar as últimas senhas chamadas.' },
  { para: '/atendente', titulo: 'Atendente', texto: 'Chamar e atender senhas no guichê.' },
  { para: '/gestor', titulo: 'Gestor', texto: 'Relatórios, auditoria e guichês.' },
];

export default function Home() {
  const { usuario } = useAuth();
  return (
    <main className="pagina home">
      <h1 className="titulo-home">
        nassau<strong>Tickets</strong>
      </h1>
      <p className="subtitulo">Controle de atendimento do Laboratório de Análises Clínicas</p>
      <ul className="grade-telas">
        {TELAS.map((t) => (
          <li key={t.para}>
            <Link className="cartao-link" to={t.para}>
              <span className="cartao-titulo">{t.titulo}</span>
              <span>{t.texto}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!usuario && (
        <p className="centralizado">
          <Link to="/login">Entrar como atendente ou gestor</Link>
        </p>
      )}
    </main>
  );
}
