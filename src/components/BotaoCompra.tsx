import { Icone } from './Icone';
import type { ReactNode } from 'react';
import { useFormato } from './useFormato';

interface Props {
  rotulo: ReactNode;
  custo: number;
  habilitado: boolean;
  aoComprar: () => void;
  classe?: string;
}

/** Botão de compra que responde no toque (pointerdown) e também ao teclado. */
export function BotaoCompra({ rotulo, custo, habilitado, aoComprar, classe = '' }: Props) {
  const fmt = useFormato();
  return (
    <button
      className={`botao botao-compra ${classe}`}
      disabled={!habilitado}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button === 0) {
          e.preventDefault();
          aoComprar();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          aoComprar();
        }
      }}
    >
      <span>{rotulo}</span>
      <span className="preco"><Icone nome="ouro" tam={16} /> {fmt(custo)}</span>
    </button>
  );
}
