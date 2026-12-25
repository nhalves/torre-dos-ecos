import { useEffect } from 'react';
import { INTERVALO_SAVE_MS, INTERVALO_UI_MS, OFFLINE_MIN_S_JANELA } from '../game/config';
import { atualizarSemAtrapalhar } from './atualizar';
import { parado } from './guarda';
import { useJogo } from './jogo';
import { passarNoite, useNoite } from './noite';

/** Loop principal: requestAnimationFrame com delta real, UI no máx. ~10x/s. */
export function useLoop(): void {
  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    let acumulado = 0;
    // uma atualização pode reabrir o jogo com a aba já escondida
    let horaOculto: number | null = document.visibilityState === 'hidden' ? Date.now() : null;

    const passar = (agora: number) => {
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
    };
    const quadro = (agora: number) => {
      if (parado()) return;
      // o próximo quadro é pedido antes: um erro em um deles não congela o jogo
      raf = requestAnimationFrame(quadro);
      try {
        passar(agora);
      } catch (erro) {
        acumulado = 0;
        console.error(erro);
      }
    };
    raf = requestAnimationFrame(quadro);

    // escondido, o jogo não roda: gravar agora mudaria a hora do save e apagaria o ganho da ausência
    const salvar = () => {
      if (horaOculto === null) useJogo.getState().salvar();
    };
    const intervalo = window.setInterval(salvar, INTERVALO_SAVE_MS);
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'hidden') {
        if (horaOculto !== null) return;
        useNoite.getState().pausar(true); // a rua espera a pessoa voltar
        salvar();
        horaOculto = Date.now();
        atualizarSemAtrapalhar();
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
