// Canja: de tempos em tempos um herói convida a pessoa a tocar uma frase com ele. Recusar não custa nada.
import {
  ANDAR_CANJA,
  CANJA_A_CADA_S,
  CANJA_CONVITE_S,
  CANJA_DANO,
  CANJA_DANO_S,
  CANJA_ESTRELAS,
  CANJA_JANELA_BOA_S,
  CANJA_JANELA_PERFEITA_S,
  CANJA_MONSTROS,
  CANJA_NIVEL_DANO,
  CANJA_NIVEL_MAX,
  CANJA_NOTA_FORA,
  CANJA_VALE_BOA,
  CHORO_VEZES,
} from './config';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { lutando } from './herois';
import { ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { naEncruzilhada } from './portas';
import { umDe } from './sorteio';
import { naToada } from './toadas';
import type { EventoJogo, GameState, HeroiId } from './types';

// ---------- O convite ----------

export const canjasAbertas = (s: GameState): boolean => !s.tentativa && s.estatisticas.andarMaxHistorico >= ANDAR_CANJA;

/** Contra chefe, em câmara ou na encruzilhada ninguém para para tocar. */
const horaDeCanja = (s: GameState): boolean => canjasAbertas(s) && !s.camaras.luta && s.combate.chefeTempoRestante === null && !naEncruzilhada(s);

const vezes = (s: GameState): number => (naToada(s, 'choro') ? CHORO_VEZES : 1);

const intervalo = (s: GameState): number => CANJA_A_CADA_S / vezes(s);

/** Quem está convidando agora, ou null. */
export const conviteDaCanja = (s: GameState): HeroiId | null => (s.canja.convite > 0 && s.canja.heroi !== '' && lutando(s, s.canja.heroi) && horaDeCanja(s) ? s.canja.heroi : null);

/** Convida quem tocou menos com a pessoa: os seis andam juntos. */
function quemConvida(s: GameState, rng: () => number): HeroiId | null {
  const podem = IDS_HEROIS.filter((id) => lutando(s, id));
  const menor = Math.min(...podem.map((id) => s.canja.niveis[id]));
  const lista = podem.filter((id) => s.canja.niveis[id] === menor);
  // com mais de um, o de antes espera a vez dele voltar
  const outros = lista.filter((id) => id !== s.canja.heroi);
  return podem.length === 0 ? null : umDe(outros.length > 0 ? outros : lista, rng);
}

/** O embalo da última canja corre sempre; o convite, só fora dos chefes (rascunho mutável). */
export function passarCanja(s: GameState, dt: number, rng: () => number, eventos: EventoJogo[]): void {
  const { canja } = s;
  canja.embalo = Math.max(0, canja.embalo - dt);
  if (!horaDeCanja(s)) return;
  if (canja.convite > 0) {
    canja.convite = Math.max(0, canja.convite - dt);
    if (canja.convite === 0) canja.espera = intervalo(s);
    return;
  }
  // quem trocou para o Choro no meio da espera já sente a diferença
  canja.espera = Math.max(0, Math.min(canja.espera, intervalo(s)) - dt);
  if (canja.espera > 0) return;
  const heroi = quemConvida(s, rng);
  if (!heroi) return;
  canja.heroi = heroi;
  canja.convite = CANJA_CONVITE_S;
  eventos.push({ tipo: 'canjaChegou', id: heroi });
}

/** A pessoa aceitou. O próximo convite já começa a contar, mesmo que ela saia no meio. */
export function aceitarCanja(estado: GameState): GameState {
  if (!conviteDaCanja(estado)) return estado;
  const s = clonarEstado(estado);
  s.canja.convite = 0;
  s.canja.espera = intervalo(s);
  return s;
}

// ---------- A frase ----------

export interface NotaDaCanja {
  passo: number; // semicolcheias desde o começo da frase
  faixa: 0 | 1 | 2; // da mais grave para a mais aguda
}

/** Quantos anéis a frase dura, e as células de cada dificuldade: em que passos do anel há nota. */
const CELULAS: Record<4 | 8, number[][][]> = {
  8: [
    [[0], [0, 4], [0, 4], [4]],
    [[0, 4], [0, 4, 6], [0, 2, 4], [0, 6]],
    [[0, 2, 4], [0, 3, 6], [0, 4, 6], [0, 2, 4, 6]],
    [[0, 3, 6], [0, 2, 4, 6], [0, 2, 5], [2, 4, 6]],
  ],
  4: [
    [[0], [0], [0, 2]],
    [[0], [0, 2], [0, 2]],
    [[0, 2], [0, 2], [2]],
    [[0, 2], [0, 2], [0, 2], [2]],
  ],
};
export const PASSOS_DA_FRASE = 48;

/** Uma frase nova. `anel`: quantos passos o anel tem no ritmo que está tocando. */
export function escreverFrase(nivel: number, anel: 4 | 8, rng: () => number): NotaDaCanja[] {
  const celulas = CELULAS[anel][Math.min(CELULAS[anel].length - 1, Math.max(0, Math.floor(nivel)))];
  const passos: number[] = [];
  for (let inicio = 0; inicio < PASSOS_DA_FRASE; inicio += anel) {
    // a primeira cai no tempo forte, para a pessoa se achar
    const celula = inicio === 0 ? [0] : umDe(celulas, rng);
    passos.push(...celula.map((p) => inicio + p));
  }
  let faixa = 1;
  return passos.map((passo, i) => {
    // a melodia anda por vizinhas: quase nunca repete e quase nunca salta
    if (i > 0) {
      const sorte = rng();
      if (faixa === 1) faixa = sorte < 0.42 ? 0 : sorte < 0.84 ? 2 : 1;
      else faixa = sorte < 0.65 ? 1 : sorte < 0.85 ? faixa : 2 - faixa;
    }
    return { passo, faixa: faixa as NotaDaCanja['faixa'] };
  });
}

export type Acerto = 'perfeita' | 'boa';

/** Como um toque caiu na nota, pelos segundos de diferença; null se foi longe demais. */
export function julgarNota(desvioS: number): Acerto | null {
  const d = Math.abs(desvioS);
  return d <= CANJA_JANELA_PERFEITA_S ? 'perfeita' : d <= CANJA_JANELA_BOA_S ? 'boa' : null;
}

/** Quanto da frase saiu, de 0 a 1. Bater em tudo ao mesmo tempo não compensa. */
export function parteDaFrase(total: number, perfeitas: number, boas: number, fora: number): number {
  const p = (perfeitas + boas * CANJA_VALE_BOA - fora * CANJA_NOTA_FORA) / total;
  return Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
}

export const estrelasDaCanja = (parte: number): number => CANJA_ESTRELAS.filter((n) => parte >= n).length;

/** O fim da frase: ouro, embalo para o grupo e, com duas estrelas, mais afinidade com quem tocou. */
export function terminarCanja(estado: GameState, heroi: HeroiId, parteTocada: number): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  const parte = parteDaFrase(1, parteTocada, 0, 0);
  if (!canjasAbertas(estado)) return { estado, eventos };
  const s = clonarEstado(estado);
  const { canja } = s;
  const estrelas = estrelasDaCanja(parte);
  const ouro = ouroInimigo(s, s.andarAtual, false) * CANJA_MONSTROS * parte * vezes(s);
  ganharOuro(s, ouro);
  if (parte > 0) {
    canja.forca = CANJA_DANO * parte;
    canja.embalo = CANJA_DANO_S * vezes(s);
  }
  const subiu = estrelas >= 2 && canja.niveis[heroi] < CANJA_NIVEL_MAX;
  if (subiu) canja.niveis[heroi]++;
  canja.tocadas++;
  eventos.push({ tipo: 'canja', id: heroi, estrelas, ouro, forca: canja.embalo > 0 ? canja.forca : 0, segundos: canja.embalo, nivel: canja.niveis[heroi], subiu });
  return { estado: s, eventos };
}

// ---------- O que muda na conta ----------

/** O embalo depois de uma canja. */
export const multCanja = (s: GameState): number => (s.canja.embalo > 0 && !s.tentativa && !s.camaras.luta ? 1 + s.canja.forca : 1);

export const niveisDeCanja = (s: GameState): number => IDS_HEROIS.reduce((t, id) => t + s.canja.niveis[id], 0);

/** Dano do grupo pela afinidade com os seis. */
export const multCanjas = (s: GameState): number => 1 + CANJA_NIVEL_DANO * niveisDeCanja(s);

/** Limites para um save escrito à mão (rascunho mutável). */
export function arrumarCanja(s: GameState): void {
  const { canja } = s;
  if (!IDS_HEROIS.some((id) => id === canja.heroi)) canja.heroi = '';
  canja.espera = Math.min(CANJA_A_CADA_S, canja.espera);
  canja.convite = canja.heroi === '' ? 0 : Math.min(CANJA_CONVITE_S, canja.convite);
  canja.embalo = Math.min(CANJA_DANO_S * CHORO_VEZES, canja.embalo);
  canja.forca = Math.min(CANJA_DANO, canja.forca);
  canja.tocadas = Math.floor(canja.tocadas);
  for (const id of IDS_HEROIS) canja.niveis[id] = Math.min(CANJA_NIVEL_MAX, Math.floor(canja.niveis[id]));
}
