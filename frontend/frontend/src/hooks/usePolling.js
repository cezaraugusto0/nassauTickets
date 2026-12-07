import { useCallback, useEffect, useRef, useState } from 'react';

// Executa "buscar" agora e a cada "intervaloMs". Mantém o último dado válido quando há falha,
// para que telas como o painel continuem mostrando a última informação conhecida.
export function usePolling(buscar, intervaloMs) {
  const [estado, setEstado] = useState({ dados: null, erro: null, carregando: true, atualizadoEm: null });
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;
  const ativo = useRef(true);

  const executar = useCallback(async () => {
    try {
      const dados = await buscarRef.current();
      if (ativo.current) setEstado({ dados, erro: null, carregando: false, atualizadoEm: new Date() });
    } catch (erro) {
      if (ativo.current) setEstado((anterior) => ({ ...anterior, erro, carregando: false }));
    }
  }, []);

  useEffect(() => {
    ativo.current = true;
    executar();
    const id = setInterval(executar, intervaloMs);
    return () => {
      ativo.current = false;
      clearInterval(id);
    };
  }, [executar, intervaloMs]);

  return { ...estado, recarregar: executar };
}
