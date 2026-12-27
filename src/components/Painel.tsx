import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { useCallback, useId, useRef, type ReactNode } from 'react';
import { useArrastarFecha } from './arrastar';
import { useFocoPreso } from './foco';
import { useVoltarFecha } from './voltar';

interface Props {
  titulo: ReactNode;
  aoFechar: () => void;
  children: ReactNode;
  /** Fica preso embaixo, fora da rolagem. */
  rodape?: ReactNode;
  classe?: string;
}

/** Painel que sobe de baixo (bottom sheet). */
export function Painel({ titulo, aoFechar, children, rodape, classe = '' }: Props) {
  useVoltarFecha(true, aoFechar);
  const ref = useFocoPreso<HTMLDivElement>();
  const id = useId();
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;
  useArrastarFecha(ref, useCallback(() => fechar.current(), []));
  return (
    <div className="painel-fundo" onClick={aoFechar}>
      <div ref={ref} tabIndex={-1} className={`painel ${classe}`} role="dialog" aria-modal="true" aria-labelledby={id} onClick={(e) => e.stopPropagation()}>
        <span className="painel-puxador" aria-hidden="true" />
        <div className="painel-topo">
          <div className="painel-titulo" id={id}>{titulo}</div>
          <BotaoSom classe="no-painel" />
          <button className="painel-fechar" aria-label="Fechar" onClick={aoFechar}>
            <Icone nome="fechar" tam={24} />
          </button>
        </div>
        <div className="painel-corpo">{children}</div>
        {rodape && <div className="painel-rodape">{rodape}</div>}
      </div>
    </div>
  );
}
