// Aviso exibido quando o backend ou o banco de dados estão fora do ar.
export default function AvisoIndisponivel({ mensagem, ultimaAtualizacao }) {
  return (
    <div className="aviso aviso-erro" role="alert">
      <strong>{mensagem ?? 'Sistema temporariamente indisponível.'}</strong>
      {ultimaAtualizacao && (
        <span> Última atualização às {ultimaAtualizacao.toLocaleTimeString('pt-BR')}. Tentando reconectar…</span>
      )}
    </div>
  );
}
