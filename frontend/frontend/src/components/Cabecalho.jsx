import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Cabecalho({ titulo }) {
  const { usuario, sair } = useAuth();
  return (
    <header className="cabecalho">
      <Link to="/" className="marca" aria-label="nassauTickets, página inicial">
        nassau<strong>Tickets</strong>
      </Link>
      <h1>{titulo}</h1>
      <nav aria-label="Navegação principal" className="menu">
        {usuario && (
          <>
            <Link to="/atendente">Atendimento</Link>
            {usuario.gestor && <Link to="/gestor">Gestor</Link>}
            <span className="usuario">{usuario.nome}</span>
            <button type="button" className="botao secundario" onClick={sair}>
              Sair
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
