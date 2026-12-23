import type { ReactNode } from 'react';

interface Props<T extends string> {
  opcoes: { valor: T; rotulo: ReactNode }[];
  valor: T;
  aoMudar: (v: T) => void;
  rotulo: string;
}

/** Escolha entre poucas opções, lado a lado. */
export function Segmentos<T extends string>({ opcoes, valor, aoMudar, rotulo }: Props<T>) {
  return (
    <div className="seletor" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor} className={o.valor === valor ? 'ativo' : ''} aria-pressed={o.valor === valor} onClick={() => aoMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}
