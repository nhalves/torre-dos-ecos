import type { HeroiId } from '../game/types';
import { gota, marimba, orgao, tambor, trombeta, viola, vidro } from './instrumentos';

/** Cada herói recrutado acrescenta um instrumento à trilha. */
export const PASSOS_POR_CICLO = 64; // 4 compassos de semicolcheias
const PASSOS_COMPASSO = 16;

interface Arranjo {
  bpm: number;
  tom: number; // nota MIDI da tônica
  escala: number[];
  acordes: number[]; // grau da escala que inicia cada compasso
  gotas: boolean;
}

const MENOR = [0, 2, 3, 5, 7, 8, 10];
const DORICO = [0, 2, 3, 5, 7, 9, 10];
const LIDIO = [0, 2, 4, 6, 7, 9, 11];
const FRIGIO = [0, 1, 3, 5, 7, 8, 10];

const ARRANJOS: Arranjo[] = [
  { bpm: 78, tom: 50, escala: DORICO, acordes: [0, 5, 2, 6], gotas: true }, // Porão Úmido
  { bpm: 72, tom: 53, escala: MENOR, acordes: [0, 3, 5, 4], gotas: false }, // Salões Esquecidos
  { bpm: 82, tom: 48, escala: DORICO, acordes: [0, 3, 6, 2], gotas: false }, // Biblioteca Viva
  { bpm: 88, tom: 45, escala: FRIGIO, acordes: [0, 1, 0, 6], gotas: false }, // Forja Rubra
  { bpm: 80, tom: 53, escala: LIDIO, acordes: [0, 1, 4, 3], gotas: false }, // Céu Partido
];

export interface EstadoMusical {
  regiao: number;
  chefe: boolean;
}

export type Canais = Record<HeroiId | 'fundo', AudioNode>;

export function segundosPorPasso(m: EstadoMusical): number {
  const a = ARRANJOS[m.regiao] ?? ARRANJOS[0];
  return 60 / (a.bpm * (m.chefe ? 1.28 : 1)) / 4;
}

const ARPEJO = [0, 2, 4, 7, 4, 2, 7, 4];
const VIDRO: Record<number, number> = { 0: 7, 10: 9, 20: 8, 32: 11, 42: 9, 52: 7 };
const MARIMBA: Record<number, number> = { 2: 4, 5: 2, 7: 0, 10: 4, 13: 7, 15: 4 };
const TROMBETA: [number, number, number][] = [[0, 4, 5], [6, 6, 2], [8, 7, 7], [32, 7, 3], [36, 6, 3], [40, 4, 8]];

/** Agenda as notas de um passo da trilha. */
export function agendarPasso(ctx: BaseAudioContext, c: Canais, m: EstadoMusical, passo: number, t: number): void {
  const a = ARRANJOS[m.regiao] ?? ARRANJOS[0];
  const noCiclo = passo % PASSOS_POR_CICLO;
  const noCompasso = noCiclo % PASSOS_COMPASSO;
  const grauBase = a.acordes[Math.floor(noCiclo / PASSOS_COMPASSO)];
  const nota = (grau: number, oitava = 0) => {
    const g = grauBase + grau;
    return a.tom + 12 * (Math.floor(g / 7) + oitava) + a.escala[((g % 7) + 7) % 7];
  };
  const dp = segundosPorPasso(m);

  // fundo: um grave longo por compasso, sempre presente
  if (noCompasso === 0) orgao(ctx, c.fundo, nota(0, -1), t, dp * 15, 0.8);
  if (a.gotas && !m.chefe && Math.random() < 0.045) gota(ctx, c.fundo, t + Math.random() * dp);

  // Bruna, tambor
  const forca = ({ 0: 1, 6: 0.55, 8: 0.8, 14: 0.45 } as Record<number, number>)[noCompasso];
  if (forca) tambor(ctx, c.bruna, t, forca);
  if (m.chefe && (noCompasso === 3 || noCompasso === 11 || noCompasso === 12)) tambor(ctx, c.bruna, t, 0.6, 82);

  // Ravi, viola
  if (noCiclo % 2 === 0) viola(ctx, c.ravi, nota(ARPEJO[(noCiclo / 2) % 8]), t, noCompasso === 0 ? 1 : 0.7);

  // Lúcia, harpa de vidro
  const v = VIDRO[noCiclo];
  if (v !== undefined) vidro(ctx, c.lucia, nota(v, 0), t);

  // Tomé, órgão
  if (noCompasso === 0) for (const g of [0, 2, 4]) orgao(ctx, c.tome, nota(g), t, dp * 15.5, 0.8);

  // Kira, marimba
  const k = MARIMBA[noCompasso];
  if (k !== undefined) marimba(ctx, c.kira, nota(k, 1), t, noCompasso % 5 === 0 ? 1 : 0.7);

  // Ícaro, trombeta
  for (const [p, g, d] of TROMBETA) if (p === noCiclo) trombeta(ctx, c.icaro, nota(g), t, d * dp);
}
