import { useEffect } from 'react';
import { INTERVALO_SAVE_MS, INTERVALO_UI_MS } from '../game/config';
import { useJogo } from './jogo';

/** Loop principal: requestAnimationFrame com delta real, UI no máx. ~10x/s. */
export function useLoop(): void {
  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    let acumulado = 0;

    const quadro = (agora: number) => {
      const delta = Math.max(0, agora - ultimo);
      ultimo = agora;
      acumulado += delta;
      if (acumulado >= INTERVALO_UI_MS) {
        useJogo.getState().avancar(acumulado / 1000);
        acumulado = 0;
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);

    const salvar = () => useJogo.getState().salvar();
    const intervalo = window.setInterval(salvar, INTERVALO_SAVE_MS);
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'hidden') salvar();
    };
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    window.addEventListener('pagehide', salvar);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', aoMudarVisibilidade);
      window.removeEventListener('pagehide', salvar);
    };
  }, []);
}
