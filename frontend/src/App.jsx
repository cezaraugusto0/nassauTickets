import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Totem from './pages/Totem.jsx';
import Painel from './pages/Painel.jsx';
import Login from './pages/Login.jsx';
import Atendente from './pages/Atendente.jsx';
import Gestor from './pages/Gestor.jsx';
import RotaProtegida from './components/RotaProtegida.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/totem" element={<Totem />} />
      <Route path="/painel" element={<Painel />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/atendente"
        element={
          <RotaProtegida>
            <Atendente />
          </RotaProtegida>
        }
      />
      <Route
        path="/gestor"
        element={
          <RotaProtegida gestor>
            <Gestor />
          </RotaProtegida>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
