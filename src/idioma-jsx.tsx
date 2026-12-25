import { createElement, Fragment, type ReactNode } from 'react';
import { fraseCrua, t } from './idioma';

export { t };

type Peca = ReactNode | ((dentro: ReactNode) => ReactNode);

/** Monta uma frase com valores {0} e trechos <0>…</0> na ordem que o idioma pedir. */
export function r(chave: string, pecas: Peca[]): ReactNode {
  const montar = (texto: string): ReactNode => {
    const partes: ReactNode[] = [];
    let resto = texto;
    for (;;) {
      const m = /\{(\d+)\}|<(\d+)>([\s\S]*?)<\/\2>/.exec(resto);
      if (!m) break;
      if (m.index > 0) partes.push(resto.slice(0, m.index));
      if (m[1] !== undefined) partes.push(pecas[Number(m[1])] as ReactNode);
      else partes.push((pecas[Number(m[2])] as (d: ReactNode) => ReactNode)(montar(m[3])));
      resto = resto.slice(m.index + m[0].length);
    }
    if (resto) partes.push(resto);
    return createElement(Fragment, null, ...partes);
  };
  return montar(fraseCrua(chave));
}
