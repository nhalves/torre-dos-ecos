import { RARIDADES } from '../game/config';
import { figuraItem } from '../game/data/figurasItem';
import { NOMES_RARIDADE } from '../game/data/itens';
import type { Item } from '../game/types';

/** Desenho do item na cor da raridade. Os pontos repetem a raridade para quem não distingue as cores. */
export function FiguraItem({ item, tam = 38 }: { item: Item; tam?: number }) {
  return (
    <span className={`figura-item r-${item.raridade}`} aria-label={NOMES_RARIDADE[item.raridade]} role="img">
      <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden="true">
        <path d={figuraItem(item)} fill="currentColor" fillRule="evenodd" />
      </svg>
      <span className="pontos" aria-hidden="true">
        {Array.from({ length: RARIDADES.indexOf(item.raridade) + 1 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
    </span>
  );
}
