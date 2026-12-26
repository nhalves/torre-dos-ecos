import { useEffect, useMemo, useRef } from 'react';

const ESPERA_MS = 400;
const PASSO_MS = 110;
const PASSO_RAPIDO_MS = 55;
/** Depois de tantas compras seguidas, acelera. */
const ACELERA_EM = 12;
/** O clique que o navegador manda logo depois de soltar o dedo não conta de novo. */
const ECO_MS = 700;

/**
 * Toque faz uma vez; segurar repete até soltar.
 * `naLista`: o botão mora em uma tela que rola, então o toque só vale ao soltar o dedo. Quem encosta nele para rolar não compra nada.
 */
export function useSegurar(fazer: () => void, naLista = false) {
  const ref = useRef(fazer);
  ref.current = fazer;
  const parar = useRef<(() => void) | null>(null);
  useEffect(() => () => parar.current?.(), []);
  return useMemo(() => {
    let ultimo = -Infinity; // quando o ponteiro saiu
    return {
      onPointerDown: (e: React.PointerEvent) => {
        if (e.button !== 0 || !e.isPrimary) return;
        parar.current?.();
        const id = e.pointerId;
        const aoSoltarVale = naLista && e.pointerType !== 'mouse';
        const { clientX, clientY } = e;
        let feitas = 0;
        let relogio = 0;
        const repetir = () => {
          feitas++;
          ref.current();
          relogio = window.setTimeout(repetir, feitas < ACELERA_EM ? PASSO_MS : PASSO_RAPIDO_MS);
        };
        const fim = (ev?: PointerEvent) => {
          if (ev && ev.pointerId !== id) return;
          window.clearTimeout(relogio);
          window.removeEventListener('pointerup', fim);
          window.removeEventListener('pointercancel', fim);
          window.removeEventListener('blur', sair);
          parar.current = null;
          ultimo = performance.now();
          const parado = ev?.type === 'pointerup' && Math.hypot(ev.clientX - clientX, ev.clientY - clientY) < 12;
          if (aoSoltarVale && feitas === 0 && parado) ref.current();
        };
        const sair = () => fim();
        // na janela, porque o botão pode apagar ou sumir com o dedo ainda nele
        window.addEventListener('pointerup', fim);
        window.addEventListener('pointercancel', fim);
        window.addEventListener('blur', sair);
        parar.current = sair;
        relogio = window.setTimeout(repetir, ESPERA_MS);
        if (!aoSoltarVale) ref.current();
      },
      // teclado e leitor de tela chegam só com o clique
      onClick: () => {
        if (parar.current || performance.now() - ultimo < ECO_MS) return;
        ref.current();
      },
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    };
  }, [naLista]);
}

/** Só reage ao botão principal do mouse ou ao toque; Enter e espaço chegam pelo onClick sem ponteiro. */
export function aoAcionar(fn: () => void) {
  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button === 0) fn();
    },
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0) fn();
    },
  };
}
