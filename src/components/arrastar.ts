import { useEffect, type RefObject } from 'react';

/** Quanto o dedo precisa descer, ou com que pressa, para fechar. */
const FECHA_PX = 110;
const FECHA_PX_POR_MS = 0.6;
const FOLHA = '(max-width: 899px)'; // acima disso o painel é uma coluna do lado, igual ao CSS

/** Puxar o painel para baixo fecha. Só quando o que está sob o dedo já está no topo da rolagem. */
export function useArrastarFecha(ref: RefObject<HTMLElement | null>, fechar: () => void): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let y0 = 0;
    let x0 = 0;
    let t0 = 0;
    let estado: 'nada' | 'talvez' | 'puxando' = 'nada';
    let volta = 0;

    const soltar = (y: string) => {
      el.style.transition = 'transform 0.18s ease-out';
      el.style.transform = y;
      window.clearTimeout(volta);
      volta = window.setTimeout(() => {
        el.style.transition = '';
        el.style.transform = '';
      }, 200);
    };
    const livre = (alvo: Element | null) => {
      for (let e = alvo; e && el.contains(e); e = e.parentElement) {
        if (e.scrollTop > 0 || e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement) return false;
      }
      return true;
    };
    const comecar = (e: TouchEvent) => {
      estado = 'nada';
      if (e.touches.length !== 1 || !window.matchMedia(FOLHA).matches || !livre(e.target as Element)) return;
      y0 = e.touches[0].clientY;
      x0 = e.touches[0].clientX;
      t0 = e.timeStamp;
      estado = 'talvez';
    };
    const mover = (e: TouchEvent) => {
      if (estado === 'nada') return;
      const dy = e.touches[0].clientY - y0;
      const dx = Math.abs(e.touches[0].clientX - x0);
      if (estado === 'talvez') {
        if (Math.abs(dy) < 8 && dx < 8) return;
        // para cima, de lado ou com a rolagem já em curso, o gesto não é para fechar
        if (dy < dx || !e.cancelable) {
          estado = 'nada';
          return;
        }
        estado = 'puxando';
        el.style.transition = 'none';
      }
      if (e.cancelable) e.preventDefault();
      el.style.transform = `translateY(${Math.max(0, dy)}px)`;
    };
    const terminar = (e: TouchEvent) => {
      if (estado !== 'puxando') return;
      estado = 'nada';
      const dy = e.changedTouches[0].clientY - y0;
      const rapido = dy > 40 && dy / Math.max(1, e.timeStamp - t0) > FECHA_PX_POR_MS;
      if (e.type === 'touchend' && (dy > FECHA_PX || rapido)) {
        soltar('translateY(100%)');
        window.setTimeout(fechar, 150);
      } else soltar('translateY(0)');
    };
    el.addEventListener('touchstart', comecar, { passive: true });
    el.addEventListener('touchmove', mover, { passive: false });
    el.addEventListener('touchend', terminar);
    el.addEventListener('touchcancel', terminar);
    return () => {
      window.clearTimeout(volta);
      el.removeEventListener('touchstart', comecar);
      el.removeEventListener('touchmove', mover);
      el.removeEventListener('touchend', terminar);
      el.removeEventListener('touchcancel', terminar);
    };
    // `fechar` chega estável, por ref, de quem usa
  }, [ref, fechar]);
}
