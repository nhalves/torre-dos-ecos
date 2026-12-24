import { useEffect } from 'react';
import { INTERVALO_SAVE_MS, INTERVALO_UI_MS, OFFLINE_MIN_S_JANELA } from '../game/config';
import { useJogo } from './jogo';
import { passarNoite, useNoite } from './noite';

/** Loop principal: requestAnimationFrame com delta real, UI no máx. ~10x/s. */
export function useLoop(): void {
  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    let acumulado = 0;
    let horaOculto: number | null = null;

    const quadro = (agora: number) => {
      const delta = Math.max(0, agora - ultimo);
      ultimo = agora;
      if (delta / 1000 >= OFFLINE_MIN_S_JANELA) {
        // o navegador congelou a página (celular dormindo etc.)
        useJogo.getState().voltarDeAusencia(delta / 1000);
        acumulado = 0;
      } else {
        acumulado += delta;
        if (acumulado >= INTERVALO_UI_MS) {
          useJogo.getState().avancar(acumulado / 1000);
          passarNoite();
          acumulado = 0;
        }
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);

    const salvar = () => useJogo.getState().salvar();
    const intervalo = window.setInterval(salvar, INTERVALO_SAVE_MS);
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'hidden') {
        horaOculto = Date.now();
        useNoite.getState().pausar(true); // a rua espera a pessoa voltar
        salvar();
      } else if (horaOculto !== null) {
        const segundos = Math.max(0, (Date.now() - horaOculto) / 1000);
        horaOculto = null;
        ultimo = performance.now();
        acumulado = 0;
        useJogo.getState().voltarDeAusencia(segundos);
      }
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
