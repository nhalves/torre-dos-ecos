import { useSyncExternalStore } from 'react';
import { useJogo } from '../store/jogo';

function useMidia(consulta: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(consulta);
      m.addEventListener('change', avisar);
      return () => m.removeEventListener('change', avisar);
    },
    () => window.matchMedia(consulta).matches,
  );
}

/** Tela larga: a luta fica sempre à vista, com as outras telas ao lado. Igual à regra do CSS. */
export const useTelaLarga = () => useMidia('(min-width: 900px), (orientation: landscape) and (min-width: 640px)');

/** Celular deitado: as habilidades ficam dos lados do monstro, porque embaixo não sobra altura. */
export const usePaisagemBaixa = () => useMidia('(max-height: 560px) and (orientation: landscape)');

/** Poucos efeitos: escolha do jogador, aparelho lento ou "reduzir movimento" no sistema. */
export function useModoLeve(): boolean {
  const reduzir = useMidia('(prefers-reduced-motion: reduce)');
  const escolha = useJogo((s) => s.estado.configuracoes.efeitos);
  const lento = useJogo((s) => s.aparelhoLento);
  if (escolha === 'auto') return reduzir || lento;
  return escolha === 'leve';
}

/** Monitor grande: cabe uma terceira coluna com missões e mapa. */
export const useTelaEnorme = () => useMidia('(min-width: 1360px) and (min-height: 620px)');
