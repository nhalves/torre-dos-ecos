import { registerSW } from 'virtual:pwa-register';
import { guardarTodaArte } from './arte';

/** Evento beforeinstallprompt (não tipado no DOM padrão). */
export interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** A versão em um arquivo só (para testar por link) não baixa arquivos. */
export const PODE_BAIXAR = import.meta.env.VITE_ARQUIVO_UNICO !== '1';

/** Só o endereço oficial se instala: nem o teste por link, nem o pacote do itch.io, que roda dentro da página de lá. */
export const PODE_VIRAR_APP = PODE_BAIXAR && import.meta.env.VITE_ITCH !== '1';

let eventoInstalar: EventoInstalar | null = null;
let trocar: ((recarregar?: boolean) => Promise<void>) | null = null;
let versaoNova = false;
const ouvintes = new Set<() => void>();

function avisarOuvintes() {
  for (const o of ouvintes) o();
}

/** Na primeira visita, as imagens da abertura chegam antes de existir quem as guarde: pede de novo, e elas vêm do cache do navegador. */
function guardarArteJaVista(): void {
  const sw = navigator.serviceWorker;
  if (!sw || sw.controller) return;
  sw.addEventListener(
    'controllerchange',
    () => {
      for (const { name } of performance.getEntriesByType('resource')) if (name.endsWith('.webp')) fetch(name).catch(() => {});
    },
    { once: true },
  );
}

export function iniciarPwa(): void {
  if (import.meta.env.PROD && PODE_VIRAR_APP) {
    trocar = registerSW({
      immediate: true,
      onNeedRefresh: () => {
        versaoNova = true;
        avisarOuvintes();
      },
    });
  }
  guardarArteJaVista();
  // instalado, o jogo promete abrir sem internet: guarda aos poucos também a arte que a pessoa ainda não viu
  if (jaInstalado()) window.setTimeout(() => void guardarTodaArte(), 60_000);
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

export const versaoNovaPronta = (): boolean => versaoNova;

/** Abre o jogo de novo na versão mais nova que houver. */
export async function atualizarJogo(): Promise<void> {
  if (versaoNova && trocar) {
    window.setTimeout(() => location.reload(), 2_000); // se o navegador não reabrir sozinho
    await trocar(true);
    return;
  }
  await navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
  location.reload();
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
