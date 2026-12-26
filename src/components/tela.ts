import { SEM_LINKS } from '../loja';
import { useEffect, useSyncExternalStore } from 'react';
import { usePreferencias } from '../store/preferencias';

export const PODE_ACENDER = 'wakeLock' in navigator;

/** Segura a tela acesa enquanto o jogo está à vista. O navegador solta sozinho quando a aba se esconde. */
export function useTelaAcesa(): void {
  const quer = usePreferencias((p) => p.telaAcesa);
  useEffect(() => {
    if (!quer || !PODE_ACENDER) return;
    let trava: WakeLockSentinel | null = null;
    let acabou = false;
    const pedir = async () => {
      if (document.visibilityState !== 'visible' || (trava && !trava.released)) return;
      try {
        const nova = await navigator.wakeLock.request('screen');
        if (acabou) void nova.release();
        else trava = nova;
      } catch {
        // bateria fraca ou navegador que não deixa: a tela apaga como sempre
      }
    };
    void pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      acabou = true;
      document.removeEventListener('visibilitychange', pedir);
      void trava?.release();
    };
  }, [quer]);
}

export const PODE_ENCHER = document.fullscreenEnabled === true && !SEM_LINKS;

export function useTelaCheia(): boolean {
  return useSyncExternalStore(
    (avisar) => {
      document.addEventListener('fullscreenchange', avisar);
      return () => document.removeEventListener('fullscreenchange', avisar);
    },
    () => document.fullscreenElement !== null,
  );
}

export function alternarTelaCheia(): void {
  const pedido = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  pedido.catch(() => {});
}
