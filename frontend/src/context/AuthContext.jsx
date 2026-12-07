import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, guardarToken, lerToken, limparToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(lerToken()));

  // Ao abrir a página, valida o token guardado.
  useEffect(() => {
    if (!lerToken()) return;
    api
      .eu()
      .then((r) => setUsuario(r.usuario))
      .catch(() => {
        /* token inválido já foi removido pela API; backend fora do ar mantém o estado atual */
      })
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    const aoExpirar = () => setUsuario(null);
    window.addEventListener('nt:sessao-expirada', aoExpirar);
    return () => window.removeEventListener('nt:sessao-expirada', aoExpirar);
  }, []);

  const entrar = useCallback(async (login, senha) => {
    const r = await api.login(login, senha);
    guardarToken(r.token);
    setUsuario(r.usuario);
    return r.usuario;
  }, []);

  const sair = useCallback(() => {
    limparToken();
    setUsuario(null);
  }, []);

  const valor = useMemo(() => ({ usuario, carregando, entrar, sair }), [usuario, carregando, entrar, sair]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
