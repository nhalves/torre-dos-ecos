import type { HeroiId, ToadaId } from '../game/types';
import { BATIDAS } from './batidas';
import { notaDoGrau, type Harmonia } from './harmonia';
import { badalada, bigorna, coro, freq, gota, marimba, orgao, sopro, tambor, trombeta, viola, vidro } from './instrumentos';

/**
 * Cada herói recrutado acrescenta um instrumento à trilha. Cada região tem harmonia,
 * desenho rítmico e uma cor própria no fundo, em duas partes que se alternam.
 */
export const PASSOS_POR_CICLO = 64; // 4 compassos de semicolcheias
const PASSOS_COMPASSO = 16;

type Notas = Record<number, number>; // passo → grau da escala (ou força, no tambor)
type Frase = [number, number, number][]; // passo, grau, duração em passos

interface Arranjo {
  bpm: number;
  tom: number; // nota MIDI da tônica
  escala: number[];
  acordes: [number[], number[]]; // grau que inicia cada compasso, nas partes A e B
  tambor: Notas;
  viola: number[]; // um grau a cada 2 passos
  vidro: Notas; // no ciclo de 4 compassos
  marimba: Notas; // no compasso
  trombeta: [Frase, Frase];
  /** Som do lugar: gotas, caixinha de música, folhas, bigorna, coro. */
  cor: (ctx: BaseAudioContext, d: AudioNode, k: Compasso) => void;
}

interface Compasso {
  t: number;
  dp: number;
  noCiclo: number;
  noCompasso: number;
  parteB: boolean;
  chefe: boolean;
  nota: (grau: number, oitava?: number) => number;
}

const HARMONICA = [0, 2, 3, 5, 7, 8, 11];
const DORICO = [0, 2, 3, 5, 7, 9, 10];
const LIDIO = [0, 2, 4, 6, 7, 9, 11];
const FRIGIO = [0, 1, 3, 5, 7, 8, 10];
const MIXOLIDIO = [0, 2, 4, 5, 7, 9, 10];
const EOLIO = [0, 2, 3, 5, 7, 8, 10];
const OCTATONICA = [0, 1, 3, 4, 6, 7, 9];

/** A valsa quebrada do baile: a frase tem 12 passos e por isso nunca cai igual no compasso. */
const CAIXINHA: Notas = { 0: 7, 4: 9, 6: 11, 8: 9 };

const ARRANJOS: Arranjo[] = [
  {
    // Porão Úmido: devagar, com espaço para as gotas
    bpm: 78,
    tom: 50,
    escala: DORICO,
    acordes: [[0, 5, 2, 6], [0, 3, 5, 4]],
    tambor: { 0: 1, 6: 0.55, 8: 0.8, 14: 0.45 },
    viola: [0, 2, 4, 7, 4, 2, 7, 4],
    vidro: { 0: 7, 10: 9, 20: 8, 32: 11, 42: 9, 52: 7 },
    marimba: { 2: 4, 5: 2, 7: 0, 10: 4, 13: 7, 15: 4 },
    trombeta: [[[0, 4, 5], [6, 6, 2], [8, 7, 7], [32, 7, 3], [36, 6, 3], [40, 4, 8]], [[0, 7, 6], [8, 8, 3], [12, 9, 10], [40, 8, 4], [48, 7, 10]]],
    cor: (ctx, d, k) => {
      if (!k.chefe && Math.random() < 0.06) gota(ctx, d, k.t + Math.random() * k.dp);
    },
  },
  {
    // Salões Esquecidos: valsa torta de caixinha de música sobre um baile parado
    bpm: 72,
    tom: 53,
    escala: HARMONICA,
    acordes: [[0, 3, 4, 0], [5, 3, 1, 4]],
    tambor: { 0: 0.8, 6: 0.35, 8: 0.7, 12: 0.4 },
    viola: [0, 4, 7, 4, 2, 4, 7, 2],
    vidro: { 0: 11, 8: 9, 16: 10, 32: 12, 40: 9, 48: 8, 56: 7 },
    marimba: { 0: 0, 3: 4, 6: 7, 8: 2, 11: 4, 14: 7 },
    trombeta: [[[8, 7, 8], [24, 6, 6], [40, 5, 6], [48, 4, 12]], [[0, 4, 6], [8, 7, 10], [32, 9, 6], [40, 8, 4], [48, 7, 14]]],
    cor: (ctx, d, k) => {
      const g = CAIXINHA[k.noCiclo % 12];
      if (!k.chefe && g !== undefined && (k.parteB || k.noCiclo >= 32)) vidro(ctx, d, k.nota(g, 1), k.t, 0.32, 0.7);
    },
  },
  {
    // Biblioteca Viva: pizzicato curioso, folhas passando
    bpm: 82,
    tom: 48,
    escala: DORICO,
    acordes: [[0, 3, 6, 2], [5, 2, 3, 6]],
    tambor: { 0: 0.9, 7: 0.4, 8: 0.7, 11: 0.35, 14: 0.5 },
    viola: [0, 7, 4, 9, 2, 7, 4, 5],
    vidro: { 4: 9, 14: 11, 28: 8, 36: 12, 46: 11, 60: 9 },
    marimba: { 0: 7, 2: 4, 3: 5, 6: 7, 8: 9, 11: 7, 14: 4 },
    trombeta: [[[0, 2, 3], [4, 4, 3], [8, 7, 6], [32, 9, 4], [38, 7, 8]], [[16, 7, 4], [20, 8, 4], [24, 9, 7], [48, 11, 6], [56, 9, 6]]],
    cor: (ctx, d, k) => {
      if (k.noCompasso % 4 === 2 && Math.random() < 0.3) sopro(ctx, d, k.t, 0.05, 0.16, 3800, 1500);
      if (k.parteB && k.noCompasso === 4) marimba(ctx, d, k.nota(11, 1), k.t, 0.35);
    },
  },
  {
    // Forja Rubra: marcha pesada, a bigorna marca o contratempo
    bpm: 88,
    tom: 45,
    escala: FRIGIO,
    acordes: [[0, 1, 0, 6], [5, 1, 3, 4]],
    tambor: { 0: 1.1, 3: 0.5, 6: 0.7, 8: 1, 11: 0.5, 12: 0.6 },
    viola: [0, 0, 7, 0, 4, 0, 5, 4],
    vidro: { 12: 8, 28: 7, 44: 11, 60: 8 },
    marimba: { 0: 0, 2: 0, 4: 4, 6: 0, 8: 0, 10: 5, 12: 4, 14: 1 },
    trombeta: [[[0, 0, 5], [6, 4, 2], [8, 7, 8], [32, 8, 4], [36, 7, 10]], [[0, 7, 3], [4, 7, 3], [8, 8, 7], [32, 11, 5], [38, 9, 2], [40, 8, 4], [48, 7, 12]]],
    cor: (ctx, d, k) => {
      if (k.noCompasso === 4 || k.noCompasso === 12) bigorna(ctx, d, k.t, k.noCompasso === 12 ? 0.65 : 0.45);
      if (k.parteB && k.noCompasso === 15) bigorna(ctx, d, k.t, 0.3, 830);
      if (k.noCompasso === 8) sopro(ctx, d, k.t, 0.07, k.dp * 7, 200, 900, 'lowpass'); // o fole
    },
  },
  {
    // Céu Partido: aberto e claro, com um coro que nunca respira
    bpm: 80,
    tom: 53,
    escala: LIDIO,
    acordes: [[0, 1, 4, 3], [5, 4, 1, 1]],
    tambor: { 0: 0.8, 8: 0.6, 13: 0.3, 14: 0.4 },
    viola: [0, 4, 8, 9, 7, 4, 8, 11],
    vidro: { 0: 14, 6: 11, 12: 9, 24: 12, 32: 14, 38: 15, 44: 11, 56: 9 },
    marimba: { 1: 7, 4: 9, 7: 11, 9: 8, 12: 7, 15: 4 },
    trombeta: [[[0, 4, 6], [8, 8, 7], [32, 9, 4], [36, 8, 4], [40, 7, 12]], [[0, 7, 4], [4, 8, 4], [8, 11, 14], [32, 12, 6], [40, 11, 6], [48, 8, 14]]],
    cor: (ctx, d, k) => {
      if (k.noCompasso === 0) for (const g of k.parteB ? [4, 7, 9] : [2, 7]) coro(ctx, d, k.nota(g), k.t, k.dp * 18, 0.7);
      if (k.noCiclo === 0) badalada(ctx, d, k.t, freq(k.nota(0)), 0.16, 5);
    },
  },
  {
    // Relojoaria Parada: engrenagem de notas curtas; o tique soa sempre, o taque nunca
    bpm: 72,
    tom: 52,
    escala: MIXOLIDIO,
    acordes: [[0, 6, 3, 0], [4, 3, 6, 4]],
    tambor: { 0: 0.9, 4: 0.3, 8: 0.75, 12: 0.3, 15: 0.4 },
    viola: [0, 4, 2, 4, 7, 4, 2, 4],
    vidro: { 0: 14, 4: 11, 16: 13, 20: 11, 32: 9, 36: 11, 48: 12, 52: 14, 56: 11 },
    marimba: { 0: 7, 1: 4, 4: 7, 5: 4, 8: 9, 9: 7, 12: 5, 13: 4 },
    trombeta: [[[0, 7, 4], [6, 6, 2], [8, 4, 7], [40, 9, 4], [46, 8, 2], [48, 7, 10]], [[0, 11, 6], [8, 9, 4], [14, 8, 2], [16, 7, 8], [40, 6, 4], [48, 7, 12]]],
    cor: (ctx, d, k) => {
      if (k.noCompasso % 4 === 0) bigorna(ctx, d, k.t, 0.13, 2600);
      // o cuco só lembra de cantar no fim da volta
      if (!k.chefe && (k.noCiclo === 56 || k.noCiclo === 59)) sopro(ctx, d, k.t, 0.16, 0.2, k.noCiclo === 56 ? 740 : 590, k.noCiclo === 56 ? 730 : 580);
    },
  },
  {
    // Mar de Dentro: balanço de onda, notas longas, um canto muito grave no fundo
    bpm: 74,
    tom: 50,
    escala: EOLIO,
    acordes: [[0, 5, 2, 6], [3, 0, 5, 4]],
    tambor: { 0: 0.85, 6: 0.45, 12: 0.55 },
    viola: [0, 4, 7, 9, 11, 9, 7, 4],
    vidro: { 0: 9, 6: 11, 12: 14, 22: 12, 32: 11, 38: 9, 44: 7, 54: 8 },
    marimba: { 0: 4, 3: 7, 6: 9, 9: 7, 12: 4 },
    trombeta: [[[0, 4, 10], [12, 7, 12], [32, 6, 8], [40, 5, 6], [48, 4, 14]], [[0, 9, 8], [8, 8, 6], [16, 7, 14], [36, 11, 8], [44, 9, 4], [48, 7, 14]]],
    cor: (ctx, d, k) => {
      if (k.noCiclo % 32 === 0) sopro(ctx, d, k.t, 0.1, k.dp * 16, 180, 900, 'lowpass'); // a onda vem
      if (k.noCiclo % 32 === 16) sopro(ctx, d, k.t, 0.08, k.dp * 15, 900, 160, 'lowpass'); // e volta
      if (k.parteB && k.noCompasso === 0) coro(ctx, d, k.nota(0, -1), k.t, k.dp * 17, 0.9); // a Baleia, quase
      if (!k.chefe && Math.random() < 0.03) gota(ctx, d, k.t + Math.random() * k.dp);
    },
  },
  {
    // O Avesso: os ataques caem depois do tempo, e de vez em quando o Silêncio passa e a música prende a respiração
    bpm: 78,
    tom: 49,
    escala: OCTATONICA,
    acordes: [[0, 2, 4, 1], [5, 3, 1, 4]],
    tambor: { 2: 0.6, 5: 0.4, 8: 1, 11: 0.4, 14: 0.7 },
    viola: [7, 4, 5, 2, 4, 1, 2, 0],
    vidro: { 2: 11, 10: 9, 18: 12, 26: 8, 34: 13, 42: 9, 50: 11 },
    marimba: { 1: 4, 4: 7, 6: 3, 9: 5, 11: 2, 14: 4 },
    trombeta: [[[4, 9, 6], [12, 8, 4], [20, 6, 10], [40, 7, 8]], [[2, 11, 4], [8, 9, 6], [18, 8, 4], [24, 7, 10], [44, 4, 12]]],
    cor: (ctx, d, k) => {
      // um sopro que cresce e some no golpe, como fita tocada ao contrário
      if (k.noCompasso === 4) sopro(ctx, d, k.t, 0.07, k.dp * 4, 300, 2600);
      if (k.noCompasso === 8) coro(ctx, d, k.nota(k.parteB ? 4 : 2), k.t, k.dp * 9, 0.6);
      if (k.noCiclo === 32 && k.parteB) badalada(ctx, d, k.t, freq(k.nota(1)), 0.14, 4);
    },
  },
  {
    // O Dia Seguinte: valsa de quem ainda está de pijama, com passarinho e uma chaleira ao longe
    bpm: 76,
    tom: 55,
    escala: MIXOLIDIO,
    acordes: [[0, 3, 0, 4], [5, 3, 1, 4]],
    tambor: { 0: 0.6, 6: 0.25, 10: 0.35 },
    viola: [0, 4, 7, 4, 9, 7, 4, 2],
    vidro: { 0: 11, 6: 9, 10: 7, 22: 9, 32: 14, 38: 12, 42: 11, 54: 9 },
    marimba: { 2: 4, 4: 7, 8: 9, 10: 7, 14: 4 },
    trombeta: [[[0, 4, 6], [8, 7, 8], [32, 9, 4], [36, 8, 2], [40, 7, 12]], [[0, 11, 6], [8, 9, 6], [16, 8, 12], [36, 7, 4], [42, 5, 4], [48, 4, 14]]],
    cor: (ctx, d, k) => {
      // o passarinho responde a si mesmo, nunca na mesma hora
      if (!k.chefe && k.noCompasso === 6 && Math.random() < 0.4) [0, 0.09, 0.2].forEach((q, i) => sopro(ctx, d, k.t + q, 0.05, 0.07, 3000 + i * 260, 3500 - i * 180));
      if (k.parteB && k.noCiclo === 48) sopro(ctx, d, k.t, 0.05, k.dp * 14, 1500, 2700); // a água ferve
      if (k.noCiclo === 0) badalada(ctx, d, k.t, freq(k.nota(4)), 0.08, 4);
    },
  },
];

export interface EstadoMusical {
  regiao: number;
  chefe: boolean;
  andamento?: number; // na Relojoaria a música corre e se arrasta
  toada?: ToadaId | ''; // o ritmo da subida
}

export type Canais = Record<HeroiId | 'fundo', AudioNode>;

export function segundosPorPasso(m: EstadoMusical): number {
  const a = ARRANJOS[m.regiao] ?? ARRANJOS[0];
  return 60 / (a.bpm * (m.chefe ? (m.toada ? 1.16 : 1.28) : 1) * (m.andamento ?? 1) * (m.toada ? BATIDAS[m.toada].andamento : 1)) / 4;
}

/** Quantos passos o anel tem: na Valsa ele fecha a cada tempo. */
export const passosDoAnel = (m: EstadoMusical): 4 | 8 => (m.toada ? BATIDAS[m.toada].anel : 8);

export const passosDoCompasso = (m: EstadoMusical): number => (m.toada ? BATIDAS[m.toada].compasso : PASSOS_COMPASSO);

/** O acorde que a trilha toca neste passo. */
export function harmoniaDaRegiao(m: EstadoMusical, passo: number): Harmonia {
  const a = ARRANJOS[m.regiao] ?? ARRANJOS[0];
  const ciclo = passosDoCompasso(m) * 4;
  const parteB = Math.floor(passo / ciclo) % 4 >= 2; // A A B B
  return { tom: a.tom, escala: a.escala, grau: a.acordes[parteB ? 1 : 0][Math.floor((passo % ciclo) / passosDoCompasso(m))] };
}

/** O que a luta acrescenta à música, em qualquer região: a sequência no anel enche o ritmo, e o chefe quase vencido acelera o tambor. */
export interface Embalo {
  sequencia: number;
  chefeNoFim: boolean;
}
export const EMBALO_CHOCALHO = 4;
export const EMBALO_PALMAS = 8;

/** `p` é o passo dentro do compasso. */
export function agendarEmbalo(ctx: BaseAudioContext, c: Canais, e: Embalo, p: number, t: number): void {
  if (e.sequencia >= EMBALO_CHOCALHO && p % 2 === 0) sopro(ctx, c.fundo, t, p % 4 === 2 ? 0.11 : 0.05, 0.05, 7200, 5200, 'highpass');
  if (e.sequencia >= EMBALO_PALMAS && p % 8 === 4) for (const [q, v] of [[0, 0.16], [0.012, 0.13], [0.026, 0.2]]) sopro(ctx, c.fundo, t + q, v, 0.07, 1700, 1100);
  if (e.chefeNoFim && p % 2 === 0) tambor(ctx, c.fundo, t, p % 8 === 6 ? 0.42 : 0.2 + p * 0.008, 104);
}

/** Agenda as notas de um passo da trilha. */
export function agendarPasso(ctx: BaseAudioContext, c: Canais, m: EstadoMusical, passo: number, t: number): void {
  const a = ARRANJOS[m.regiao] ?? ARRANJOS[0];
  const batida = m.toada ? BATIDAS[m.toada] : null;
  const compasso = passosDoCompasso(m);
  const cicloReal = passo % (compasso * 4);
  const noCompasso = cicloReal % compasso;
  // em três tempos, cada compasso da região perde o último quarto
  const noCiclo = Math.floor(cicloReal / compasso) * PASSOS_COMPASSO + noCompasso;
  const parteB = Math.floor(passo / (compasso * 4)) % 4 >= 2; // A A B B
  const h = harmoniaDaRegiao(m, passo);
  const nota = (grau: number, oitava = 0) => notaDoGrau(h, grau) + 12 * oitava;
  const dp = segundosPorPasso(m);

  // fundo: um grave longo por compasso, sempre presente, e a cor do lugar
  if (noCompasso === 0) orgao(ctx, c.fundo, nota(0, -1), t, dp * (compasso - 1), 0.8);
  if (batida) batida.cor(ctx, c.fundo, { t, dp, passo: noCompasso, ciclo: cicloReal, nota });
  else a.cor(ctx, c.fundo, { t, dp, noCiclo, noCompasso, parteB, chefe: m.chefe, nota });

  // Bruna, tambor (contra o chefe ele corre, e vira no fim da frase)
  const forca = a.tambor[noCompasso];
  const golpe = batida?.tambor[noCompasso];
  if (golpe) tambor(ctx, c.bruna, t, golpe[0], golpe[1]);
  else if (forca && !batida) tambor(ctx, c.bruna, t, forca);
  if (m.chefe && (noCompasso === 3 || noCompasso === 11 || noCompasso === 12)) tambor(ctx, c.bruna, t, 0.6, 82);
  if (noCiclo >= 60 && noCiclo % 2 === 0) tambor(ctx, c.bruna, t, 0.35 + (noCiclo - 60) * 0.1, 96);

  // Ravi, viola
  if (noCiclo % 2 === 0) viola(ctx, c.ravi, nota((batida?.viola ?? a.viola)[(noCompasso / 2) % (batida?.viola ?? a.viola).length]), t, noCompasso === 0 ? 1 : 0.7);

  // Lúcia, harpa de vidro
  const v = a.vidro[noCiclo];
  if (v !== undefined) vidro(ctx, c.lucia, nota(v), t);

  // Tomé, órgão
  if (noCompasso === 0) for (const g of [0, 2, 4]) orgao(ctx, c.tome, nota(g), t, dp * (compasso - 0.5), 0.8);

  // Kira, marimba
  const k = a.marimba[noCompasso];
  if (k !== undefined) marimba(ctx, c.kira, nota(k, 1), t, noCompasso % 5 === 0 ? 1 : 0.7);

  // Ícaro, trombeta
  for (const [p, g, d] of a.trombeta[parteB ? 1 : 0]) if (p === noCiclo) trombeta(ctx, c.icaro, nota(g), t, d * dp);
}
