import { NOMES_TIPO } from '../utils/formatar.js';

export default function CartaoSenha({ senha, destaque = false }) {
  return (
    <div className={`cartao-senha ${destaque ? 'destaque' : ''}`} data-tipo={senha.tipo}>
      <span className="numero">{senha.numero}</span>
      <span className="tipo">{NOMES_TIPO[senha.tipo]}</span>
    </div>
  );
}
