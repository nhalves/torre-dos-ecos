import '../screens/praca-toca.css';
import { COR_HEROI } from '../cena/coreografia';
import { FRASE_POR_ID } from '../game/data/frases';
import type { Casa } from '../game/types';
import { Rosto } from './Retrato';

/** Os oito compassos em miniatura. */
export function Tira({ casas, vez }: { casas: readonly Casa[]; vez: number | null }) {
  return (
    <span className="tira-musica" role="img" aria-label={`Música: ${casas.map((c) => (c === '' ? 'pausa' : FRASE_POR_ID[c].nome)).join(', ')}`}>
      {casas.map((c, i) => (
        <i key={i} className={`${i === vez ? 'vez' : ''} ${c === '' ? 'pausa' : ''}`} style={{ '--cor': c === '' ? undefined : COR_HEROI[FRASE_POR_ID[c].heroi] } as React.CSSProperties}>
          {c !== '' && <Rosto heroi={FRASE_POR_ID[c].heroi} draggable={false} />}
        </i>
      ))}
    </span>
  );
}
