import { Icone } from './Icone';
import type { ReactNode } from 'react';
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
  return (
    <div className="painel-fundo" onClick={aoFechar}>
      <div className={`painel ${classe}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="painel-topo">
          <div className="painel-titulo">{titulo}</div>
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
