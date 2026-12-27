import type { ReactNode } from 'react';
import type { NomeIcone } from '../game/data/icones';
import { Icone } from './Icone';

/** Linha que abre no lugar. A seta mostra que há algo dentro e para que lado está. */
export function Dobra({ titulo, icone, children }: { titulo: ReactNode; icone?: NomeIcone; children: ReactNode }) {
  return (
    <details className="cartao dobra">
      <summary>
        {icone && <Icone nome={icone} tam={22} classe="eco" />}
        <span className="cresce">{titulo}</span>
        <Icone nome="direita" tam={20} classe="dobra-seta" />
      </summary>
      <div className="dobra-corpo">{children}</div>
    </details>
  );
}
