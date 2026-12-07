import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { usuario, entrar } = useAuth();
  const navegar = useNavigate();
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/atendente" replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await entrar(login.trim(), senha);
      navegar('/atendente');
    } catch (e) {
      setErro(e.indisponivel ? 'Sistema indisponível. Tente novamente em instantes.' : e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="pagina login">
      <h1>Entrar</h1>
      <form onSubmit={enviar} className="formulario">
        <label htmlFor="login">Login</label>
        <input id="login" name="login" autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} required autoFocus />

        <label htmlFor="senha">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />

        {erro && (
          <div className="aviso aviso-erro" role="alert">
            {erro}
          </div>
        )}
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
