import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID } from '../game/data/frases';
import type { Casa, FraseId, HeroiId } from '../game/types';
import { coro, marimba, orgao, sopro, tambor, trombeta, viola, vidro } from './instrumentos';
import type { Harmonia } from './harmonia';
import type { Canais } from './musica';

/**
 * A música da pauta. Todas as frases são escritas em graus sobre o acorde do compasso, na mesma escala
 * e no mesmo andamento: em qualquer ordem elas soam como partes da mesma canção.
 */
export const PASSOS_COMPASSO = 16;

const TOM = 50; // ré
const DORICO = [0, 2, 3, 5, 7, 9, 10];
/** Grau que inicia cada um dos oito compassos: sai de casa, passeia e volta pedindo mais uma volta. */
const ACORDES = [0, 6, 3, 0, 2, 6, 3, 4];

/** passo, grau sobre o acorde, duração em passos, força */
type Nota = [number, number, number, number?];

/** No tambor o grau é a pele: 0 grave, 1 médio, 2 agudo. */
export const MELODIAS: Record<FraseId, Nota[]> = {
  // a, mém: dois acordes, um suspiro
  amem: [[0, 4, 6], [6, 3, 2], [8, 2, 8]],
  // reza que anda por graus vizinhos, sem levantar a voz
  oracao: [[0, 0, 3], [3, 1, 1], [4, 2, 4], [8, 1, 3], [11, 0, 1], [12, -1, 2], [14, 0, 2]],
  // manca no terceiro passo
  marcha: [[0, 0, 2, 1.2], [3, 1, 1, 0.6], [4, 1, 1, 0.8], [7, 2, 1, 0.5], [8, 0, 2, 1.1], [10, 2, 1, 0.5], [11, 2, 1, 0.6], [12, 1, 1, 0.9], [14, 0, 1, 0.7], [15, 2, 1, 0.5]],
  // galope: longa, curta, curta
  passo: [[0, 0, 2, 1], [2, 2, 1, 0.5], [3, 2, 1, 0.6], [4, 1, 2, 0.9], [6, 2, 1, 0.5], [7, 2, 1, 0.6], [8, 0, 2, 1], [10, 2, 1, 0.5], [11, 2, 1, 0.6], [12, 1, 1, 0.8], [13, 1, 1, 0.8], [14, 1, 1, 1], [15, 2, 1, 0.7]],
  // sobe, segura, cai: um chamado da estrada
  assobio: [[0, 4, 2], [2, 7, 5, 1.2], [7, 8, 1], [8, 7, 4, 1.1], [12, 4, 2], [14, 2, 2]],
  // dança de janela para janela
  janela: [[0, 7, 1], [2, 4, 1], [3, 5, 1], [4, 4, 2], [6, 2, 1], [8, 4, 1], [10, 2, 1], [11, 1, 1], [12, 0, 2], [14, 2, 1], [15, 4, 1]],
  // uma nota só, deixada no ar, e a resposta dela
  meianota: [[0, 7, 8, 1.2], [8, 9, 6, 1], [14, 8, 2, 0.6]],
  // gotas que sobem
  vidrofino: [[0, 4, 3], [2, 7, 3], [4, 9, 3], [6, 11, 5, 1.2], [10, 9, 2, 0.7], [12, 7, 4]],
  // conta moedas depressa e erra a última
  troco: [[0, 7, 1], [1, 7, 1, 0.7], [2, 9, 1], [4, 7, 1], [5, 4, 1, 0.7], [6, 5, 1], [8, 4, 1], [9, 4, 1, 0.7], [10, 7, 1], [12, 2, 1], [13, 4, 1], [15, 6, 1, 0.8]],
  // nas pontas dos pés: tudo fora do tempo forte
  trinco: [[2, 4, 1], [3, 2, 1, 0.7], [6, 7, 1], [7, 4, 1, 0.7], [10, 5, 1], [11, 4, 1, 0.7], [14, 9, 2, 1.2]],
  // o toque da manhã, tocado para não acordar ninguém
  alvorada: [[0, 0, 2], [2, 2, 2], [4, 4, 4, 1.1], [8, 7, 5, 1.1], [14, 4, 2]],
  // chamado curto, repetido até todo mundo chegar
  reunir: [[0, 4, 1], [1, 4, 1], [2, 7, 3, 1.2], [6, 4, 1], [7, 4, 1], [8, 7, 3, 1.2], [12, 8, 1], [13, 7, 1], [14, 9, 2, 1.1]],
  // passos lentos, um degrau por vez, e volta
  procissao: [[0, 0, 4], [4, 1, 4], [8, 2, 4, 1.1], [12, 1, 4]],
  // uma nota comprida no fundo e outra que responde do alto
  nave: [[0, 0, 12, 0.9], [4, 4, 4, 0.8], [8, 7, 6, 1.1], [14, 4, 2, 0.6]],
  // baixinho e crescendo até a batida
  rufo: [[0, 2, 1, 0.3], [2, 2, 1, 0.35], [4, 2, 1, 0.4], [6, 2, 1, 0.45], [8, 2, 1, 0.5], [9, 2, 1, 0.5], [10, 2, 1, 0.6], [11, 2, 1, 0.65], [12, 1, 1, 0.75], [13, 1, 1, 0.85], [14, 1, 1, 0.95], [15, 0, 1, 1.1]],
  // grave na frente, e o resto só acompanha
  bumbo: [[0, 0, 3, 1.3], [4, 1, 1, 0.5], [6, 0, 2, 1], [8, 0, 2, 1.2], [11, 1, 1, 0.5], [12, 2, 1, 0.5], [14, 0, 2, 0.9]],
  // três degraus, para, três degraus
  degrau: [[0, 0, 2], [2, 1, 2], [4, 2, 4, 1.1], [8, 2, 2], [10, 3, 2], [12, 4, 4, 1.15]],
  // o toque que manda todo mundo dormir: cai devagar
  retreta: [[0, 7, 4, 1.1], [4, 4, 4], [8, 2, 4], [12, 1, 2, 0.8], [14, 0, 2, 0.8]],
  // gira e volta para a mesma nota
  roda: [[0, 2, 1, 1.1], [2, 4, 1], [3, 2, 1, 0.8], [4, 5, 2], [6, 4, 1], [8, 2, 1, 1.1], [10, 4, 1], [11, 2, 1, 0.8], [12, 1, 2], [14, 2, 2]],
  // duas cordas juntas, em terças
  moda: [[0, 4, 1, 0.85], [0, 2, 1, 0.5], [3, 2, 1, 0.7], [4, 5, 1, 0.85], [4, 3, 1, 0.5], [8, 4, 1, 0.95], [8, 2, 1, 0.5], [11, 1, 1, 0.7], [12, 2, 1, 0.85], [12, 0, 1, 0.5]],
  // moedas caindo no fundo do bolso
  bolso: [[0, 9, 1], [2, 7, 1], [3, 5, 1, 0.8], [6, 4, 2, 1.1], [8, 7, 1], [10, 5, 1], [11, 4, 1, 0.8], [14, 2, 2, 1.1]],
  // duas batidinhas, espera, duas batidinhas
  fundos: [[1, 4, 1, 0.9], [2, 4, 1, 0.7], [5, 7, 1, 0.9], [9, 2, 1, 0.9], [10, 2, 1, 0.7], [13, 4, 1, 0.9], [15, 5, 1, 0.8]],
  // ondinhas, sem respirar
  corrente: [[0, 4, 2], [2, 5, 2, 0.8], [4, 7, 2], [6, 5, 2, 0.8], [8, 4, 2], [10, 5, 2, 0.8], [12, 7, 2], [14, 8, 2, 0.8]],
  // três toques na borda da taça
  tinido: [[0, 9, 4, 1.1], [6, 9, 3, 0.8], [8, 11, 6, 1], [14, 9, 2, 0.6]],
};

/** O acorde de cada um dos oito compassos. */
export const harmoniaDaPauta = (compasso: number): Harmonia => ({ tom: TOM, escala: DORICO, grau: ACORDES[compasso % ACORDES.length] });

const PELE = [58, 88, 132];

/** Nota MIDI de um grau sobre o acorde do compasso. */
export function altura(compasso: number, grau: number, oitava = 0): number {
  const g = ACORDES[compasso % ACORDES.length] + grau;
  return TOM + 12 * (Math.floor(g / 7) + oitava) + DORICO[((g % 7) + 7) % 7];
}

/** O herói canta no próprio instrumento, na altura em que ele soa melhor. */
function cantar(ctx: BaseAudioContext, d: AudioNode, id: HeroiId, compasso: number, [, grau, dur, forca = 1]: Nota, t: number, dp: number, volume: number): void {
  const v = forca * volume;
  switch (id) {
    case 'bruna':
      return tambor(ctx, d, t, v * 0.95, PELE[grau]);
    case 'tome':
      return orgao(ctx, d, altura(compasso, grau), t, dur * dp, v * 2.3, 0.05);
    case 'icaro':
      return trombeta(ctx, d, altura(compasso, grau), t, dur * dp * 0.92, v * 1.25);
    case 'ravi':
      return viola(ctx, d, altura(compasso, grau), t, v);
    case 'kira':
      return marimba(ctx, d, altura(compasso, grau, 1), t, v * 1.35);
    case 'lucia':
      return vidro(ctx, d, altura(compasso, grau, 1), t, v * 1.6, 0.5 + dur * dp);
  }
}

/** A resposta de Outra Margem: ninguém tem instrumento, então cantam. Uma voz no começo, a rua inteira no fim. */
export function agendarMargem(ctx: BaseAudioContext, c: Canais, casa: Casa, indice: number, passo: number, t: number, dp: number): void {
  // o rio
  if (passo % 8 === 0) sopro(ctx, c.fundo, t, 0.055, dp * 9, passo === 0 ? 260 : 420, passo === 0 ? 420 : 260, 'lowpass');
  if (casa === '') return;
  const vozes = 1 + Math.floor(indice / 2);
  if (passo === 0 && indice >= 2) coro(ctx, c.fundo, altura(indice, 0, -1), t, dp * 15, 0.8);
  for (const [em, grau, dur, forca = 1] of MELODIAS[casa]) {
    if (em !== passo) continue;
    const nota = altura(indice, grau > 7 ? grau - 7 : grau);
    const som = Math.max(3, dur + 1) * dp;
    for (let v = 0; v < vozes; v++) coro(ctx, c.fundo, nota + (v === 2 ? 12 : v === 3 ? -12 : 0), t + v * 0.022, som, (2.1 * forca) / (1 + v * 0.45));
  }
}

export interface CompassoDaPauta {
  casa: Casa;
  indice: number; // 0 a 7
  chefe: boolean;
  /** Afinação da frase: a partir da terceira ela ganha segunda voz. */
  nivel: number;
}

/** Agenda um passo da música da pauta. Na pausa sobra só a marcação do anel, bem baixa. */
export function agendarPauta(ctx: BaseAudioContext, c: Canais, k: CompassoDaPauta, passo: number, t: number, dp: number): void {
  if (k.casa === '') {
    if (passo % 8 === 0) tambor(ctx, c.fundo, t, 0.16, 70);
    return;
  }
  const { heroi } = FRASE_POR_ID[k.casa];
  // cama: baixo comprido, dedilhado leve e o pulso
  if (passo === 0) orgao(ctx, c.fundo, altura(k.indice, 0, -1), t, dp * 15, 0.75);
  if (heroi !== 'ravi' && passo % 4 === 2) viola(ctx, c.fundo, altura(k.indice, [0, 4, 2, 4][(passo - 2) / 4]), t, 0.32);
  if (heroi !== 'bruna') {
    if (passo % 8 === 0) tambor(ctx, c.fundo, t, passo === 0 ? 0.5 : 0.38, 66);
    if (k.chefe && passo % 8 === 6) tambor(ctx, c.fundo, t, 0.32, 92);
  }
  for (const n of MELODIAS[k.casa]) {
    if (n[0] !== passo) continue;
    cantar(ctx, c[heroi], heroi, k.indice, n, t, dp, 1);
    if (heroi === 'bruna') {
      if (k.nivel >= 3 && n[1] === 0) tambor(ctx, c.bruna, t + dp / 2, 0.4, 96);
      continue;
    }
    if (k.nivel >= 3 && n[2] >= 2) cantar(ctx, c[heroi], heroi, k.indice, [n[0], n[1] - 2, n[2], 0.45], t, dp, 1);
    if (k.nivel >= 5 && passo === 0) for (const h of DO_GRAVE_AO_AGUDO) if (h !== heroi && h !== 'bruna') cantar(ctx, c[h], h, k.indice, [0, h === 'lucia' ? 4 : 2, 6, 0.3], t, dp, 1);
  }
}
