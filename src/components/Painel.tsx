import { Icone } from './Icone';
import { BotaoSom } from './Som';
import { useCallback, useId, useRef, type ReactNode } from 'react';
import { useArrastarFecha } from './arrastar';
import { useFocoPreso } from './foco';
import { useVoltarFecha } from './voltar';

interface Props {
  titulo: ReactNode;
  aoFechar: () => void;
  /** Aberto de dentro de outro painel: a seta, o Esc e o botão voltar do aparelho levam de volta a ele. O X fecha tudo. */
  aoVoltar?: () => void;
  children: ReactNode;
  /** Fica preso embaixo, fora da rolagem. */
  rodape?: ReactNode;
  classe?: string;
  /** Sem o botão de volume, onde o volume já está na tela. */
  semSom?: boolean;
}

/** Painel que sobe de baixo (bottom sheet). */
export function Painel({ titulo, aoFechar, aoVoltar, children, rodape, classe = '', semSom = false }: Props) {
  useVoltarFecha(true, aoVoltar ?? aoFechar);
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
          {aoVoltar && (
            <button className="painel-fechar painel-voltar" aria-label="Voltar" onClick={aoVoltar}>
              <Icone nome="voltar" tam={24} />
            </button>
          )}
          <div className="painel-titulo" id={id}>{titulo}</div>
          {!semSom && <BotaoSom classe="no-painel" />}
          <button className="painel-fechar" aria-label="Fechar" onClick={aoFechar}>
            <Icone nome="fechar" tam={24} />
          </button>
        </div>
        <div className="painel-corpo" onScroll={(e) => ref.current?.toggleAttribute('data-rolou', e.currentTarget.scrollTop > 4)}>
          {children}
        </div>
        {rodape && <div className="painel-rodape">{rodape}</div>}
      </div>
    </div>
  );
}
