import { Icone } from './Icone';
import type { ReactNode } from 'react';
import { useSegurar } from './segurar';
import { useFormato } from './useFormato';

interface Props {
  rotulo: ReactNode;
  custo: number;
  habilitado: boolean;
  aoComprar: () => void;
  classe?: string;
  /** O botão rola junto com a tela: encostar nele para rolar não compra. */
  naLista?: boolean;
}

/** Botão de compra: um toque compra uma vez, segurar continua comprando. */
export function BotaoCompra({ rotulo, custo, habilitado, aoComprar, classe = '', naLista = false }: Props) {
  const fmt = useFormato();
  const gestos = useSegurar(aoComprar, naLista);
  // aria-disabled, e não disabled: o ouro vai e volta, e o foco do teclado não pode sumir junto
  return (
    <button className={`botao botao-ouro botao-compra ${habilitado ? '' : 'nao-da'} ${classe}`} aria-disabled={!habilitado} {...gestos}>
      <span>{rotulo}</span>
      <span className="preco"><Icone nome="ouro" tam={16} /> {fmt(custo)}</span>
    </button>
  );
}
