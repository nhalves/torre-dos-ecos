import { useEffect, useRef } from 'react';

const FOCAVEIS = 'button:not([disabled]), a[href], input:not([disabled]), textarea, summary, [tabindex="0"]';

/** Leva o foco para o painel ao abrir, segura o Tab dentro dele e devolve o foco ao fechar. */
export function useFocoPreso<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const antes = document.activeElement as HTMLElement | null;
    el.focus({ preventScroll: true });
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const lista = [...el.querySelectorAll<HTMLElement>(FOCAVEIS)].filter((x) => x.offsetParent !== null);
      if (lista.length === 0) return e.preventDefault();
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === el)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    el.addEventListener('keydown', aoTeclar);
    return () => {
      el.removeEventListener('keydown', aoTeclar);
      if (antes?.isConnected) antes.focus({ preventScroll: true });
    };
  }, []);
  return ref;
}
