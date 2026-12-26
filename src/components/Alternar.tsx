/** Linha com nome, explicação e chave de liga e desliga. */
export function Alternar({ rotulo, descricao, ligado, aoMudar }: { rotulo: string; descricao?: string; ligado: boolean; aoMudar: () => void }) {
  return (
    <button className="cartao linha alternar" role="switch" aria-checked={ligado} onClick={aoMudar}>
      <span className="cresce">
        <span className="nome">{rotulo}</span>
        {descricao && (
          <>
            <br />
            <span className="texto-2">{descricao}</span>
          </>
        )}
      </span>
      <span className={`chave ${ligado ? 'ligada' : ''}`}>
        <span />
      </span>
    </button>
  );
}
