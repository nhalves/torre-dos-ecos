import type { ToadaId } from '../game/types';
import { bigorna, coro, sopro, tambor, trombeta, viola } from './instrumentos';

/**
 * As batidas das toadas: percussão e uma voz própria por cima da harmonia de cada região.
 * Com 16 semicolcheias por compasso, menos a Valsa, que anda em três e tem 12.
 */
export interface Batida {
  andamento: number;
  /** Semicolcheias por compasso, e a cada quantas o anel fecha. */
  compasso: 12 | 16;
  anel: 4 | 8;
  /** passo → [força, frequência da pele] */
  tambor: Record<number, [number, number]>;
  /** Um grau a cada 2 passos, no lugar do dedilhado da região. */
  viola?: number[];
  /** O que só ela tem. */
  cor: (ctx: BaseAudioContext, d: AudioNode, k: { t: number; dp: number; passo: number; ciclo: number; nota: (grau: number, oitava?: number) => number }) => void;
}

const GRAVE = 58;
const MEDIO = 96;
const AGUDO = 170;

const chocalho = (ctx: BaseAudioContext, d: AudioNode, t: number, forca: number) => sopro(ctx, d, t, forca, 0.035, 6400, 4200, 'highpass');

/** Na pauta que a pessoa escreveu a toada entra só como percussão, e a Valsa marca três pulsos por compasso. */
export function agendarBatida(ctx: BaseAudioContext, d: AudioNode, id: ToadaId, passo: number, t: number, dp: number, nota: (grau: number, oitava?: number) => number): void {
  const b = BATIDAS[id];
  const golpe = id === 'valsa' ? { 0: b.tambor[0], 6: b.tambor[4], 12: b.tambor[8] }[passo] : b.tambor[passo];
  if (golpe) tambor(ctx, d, t, golpe[0] * 0.55, golpe[1]);
  if (id === 'frevo' || id === 'choro') chocalho(ctx, d, t, passo % 4 === 0 ? 0.06 : 0.03);
  else if (id !== 'valsa') b.cor(ctx, d, { t, dp, passo, ciclo: passo, nota });
}

export const BATIDAS: Record<ToadaId, Batida> = {
  valsa: {
    andamento: 0.8,
    compasso: 12,
    anel: 4,
    tambor: { 0: [1, GRAVE], 4: [0.38, MEDIO], 8: [0.38, MEDIO] },
    viola: [0, 4, 7, 9, 7, 4],
    // a rabeca puxa o primeiro tempo, o acorde responde nos outros dois
    cor: (ctx, d, k) => {
      if (k.passo === 4 || k.passo === 8) for (const g of [2, 4, 7]) viola(ctx, d, k.nota(g), k.t + g * 0.004, 0.24);
      if (k.passo === 0 && k.ciclo % 24 === 0) coro(ctx, d, k.nota(4), k.t, k.dp * 11, 0.7);
    },
  },
  frevo: {
    andamento: 1.24,
    compasso: 16,
    anel: 8,
    tambor: { 0: [0.7, GRAVE], 3: [0.4, AGUDO], 4: [0.95, GRAVE], 6: [0.45, AGUDO], 8: [0.7, GRAVE], 10: [0.4, AGUDO], 12: [0.95, GRAVE], 14: [0.5, AGUDO] },
    // caixa rufando sem parar e os metais em pergunta e resposta
    cor: (ctx, d, k) => {
      sopro(ctx, d, k.t, k.passo % 4 === 0 ? 0.075 : 0.035, 0.045, 3600, 2200, 'highpass');
      const metais: Record<number, number> = { 0: 7, 2: 9, 3: 11, 6: 9, 16: 7, 18: 4, 19: 7 };
      const g = metais[k.ciclo % 32];
      if (g !== undefined) trombeta(ctx, d, k.nota(g), k.t, k.dp * 1.4, 0.5);
    },
  },
  maracatu: {
    andamento: 0.94,
    compasso: 16,
    anel: 8,
    tambor: { 0: [1.25, 46], 3: [0.85, 52], 6: [0.95, 46], 8: [1.2, 46], 10: [0.6, MEDIO], 11: [0.9, 52], 14: [0.8, MEDIO] },
    viola: [0, 0, 4, 0, 7, 0, 4, 0],
    // o gonguê conversa com os tambores
    cor: (ctx, d, k) => {
      const g: Record<number, number> = { 0: 520, 3: 780, 6: 520, 9: 780, 12: 780 };
      if (g[k.passo]) bigorna(ctx, d, k.t, 0.3, g[k.passo]);
      if (k.passo % 2 === 0) chocalho(ctx, d, k.t, 0.05);
    },
  },
  ciranda: {
    andamento: 0.9,
    compasso: 16,
    anel: 8,
    tambor: { 0: [1.1, GRAVE], 4: [0.3, MEDIO], 8: [0.45, MEDIO], 12: [0.3, MEDIO], 14: [0.35, MEDIO] },
    viola: [0, 4, 7, 9, 11, 9, 7, 4],
    // a roda canta junto e a onda vai e volta
    cor: (ctx, d, k) => {
      if (k.passo === 0) for (const g of [2, 4]) coro(ctx, d, k.nota(g), k.t, k.dp * 14, 0.75);
      if (k.ciclo % 32 === 0) sopro(ctx, d, k.t, 0.05, k.dp * 15, 220, 900, 'lowpass');
      if (k.passo % 4 === 2) chocalho(ctx, d, k.t, 0.055);
    },
  },
  baiao: {
    andamento: 1.08,
    compasso: 16,
    anel: 8,
    tambor: { 0: [1.1, GRAVE], 3: [0.9, GRAVE], 6: [0.55, AGUDO], 8: [1, GRAVE], 11: [0.9, GRAVE], 14: [0.55, AGUDO] },
    viola: [0, 4, 6, 7, 4, 7, 6, 4],
    // o triângulo: preso, preso, solto, preso
    cor: (ctx, d, k) => bigorna(ctx, d, k.t, k.passo % 4 === 2 ? 0.2 : 0.07, 2300),
  },
  choro: {
    andamento: 1.1,
    compasso: 16,
    anel: 8,
    tambor: { 0: [0.7, GRAVE], 3: [0.3, AGUDO], 4: [0.35, MEDIO], 7: [0.3, AGUDO], 8: [0.85, GRAVE], 11: [0.3, AGUDO], 12: [0.35, MEDIO], 14: [0.35, AGUDO] },
    viola: [0, 2, 4, 7, 9, 7, 5, 4],
    // pandeiro miúdo, e as cordas graves descem no fim da frase
    cor: (ctx, d, k) => {
      chocalho(ctx, d, k.t, k.passo % 4 === 0 ? 0.07 : 0.035);
      const n = k.ciclo % 32;
      if (n >= 24) viola(ctx, d, k.nota(31 - n, -1), k.t, 0.55);
      else if (k.passo % 4 === 1) viola(ctx, d, k.nota([7, 9, 11, 8][(k.passo - 1) / 4]), k.t, 0.4);
    },
  },
};
