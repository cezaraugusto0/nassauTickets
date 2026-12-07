import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RotaProtegida({ children, gestor = false }) {
  const { usuario, carregando } = useAuth();

  if (carregando) return <p className="centralizado" role="status">Carregando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (gestor && !usuario.gestor) return <Navigate to="/atendente" replace />;
  return children;
}
