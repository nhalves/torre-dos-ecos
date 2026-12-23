import { registerSW } from 'virtual:pwa-register';

/** Evento beforeinstallprompt (não tipado no DOM padrão). */
export interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** A versão em um arquivo só (para testar por link) não pode ser instalada. */
export const PODE_VIRAR_APP = import.meta.env.VITE_ARQUIVO_UNICO !== '1';

let eventoInstalar: EventoInstalar | null = null;
const ouvintes = new Set<() => void>();

function avisarOuvintes() {
  for (const o of ouvintes) o();
}

export function iniciarPwa(): void {
  if (import.meta.env.PROD) registerSW({ immediate: true });
  // pede ao navegador para não apagar o save quando faltar espaço (o Firefox perguntaria à pessoa, então fica de fora)
  if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    eventoInstalar = e as EventoInstalar;
    avisarOuvintes();
  });
  window.addEventListener('appinstalled', () => {
    eventoInstalar = null;
    avisarOuvintes();
  });
}

export function podeInstalar(): boolean {
  return eventoInstalar !== null;
}

export function jaInstalado(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

export async function instalar(): Promise<boolean> {
  if (!eventoInstalar) return false;
  await eventoInstalar.prompt();
  const r = await eventoInstalar.userChoice;
  eventoInstalar = null;
  avisarOuvintes();
  return r.outcome === 'accepted';
}

export function ouvirInstalacao(fn: () => void): () => void {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
