// A bancada: cinco peças paradas da mesma raridade viram uma da raridade seguinte.
import { ANDAR_BANCADA, FUSAO_POR_ANDAR, FUSAO_SOZINHA_PARTE, FUSOES_POR_VEZ_MAX, PECAS_NA_FUSAO, RARIDADES } from './config';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { bonusItem, efeitoItem, gerarItem, type Rng } from './itens';
import type { EventoJogo, GameState, Item, Raridade, Slot } from './types';

export type RaridadeFundivel = Exclude<Raridade, 'lendario'>;
export const FUNDIVEIS = RARIDADES.filter((r): r is RaridadeFundivel => r !== 'lendario');

const TIPOS: Slot[] = ['arma', 'armadura', 'amuleto'];
const recorde = (s: GameState) => Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);

export const bancadaAberta = (s: GameState): boolean => !s.tentativa && recorde(s) >= ANDAR_BANCADA;

export const raridadeSeguinte = (r: RaridadeFundivel): Raridade => RARIDADES[RARIDADES.indexOf(r) + 1];

/**
 * As peças da mochila que não fazem falta, da mais fraca para a mais forte.
 * Ficam de fora as já melhoradas e, de cada tipo, tantas das melhores quantos são os heróis,
 * contadas pela força de agora e pela força sem melhorias: a que ainda vai herdar melhorias não some.
 */
export function pecasParadas(s: GameState): Item[] {
  const guardadas = new Set<string>();
  for (const tipo of TIPOS) {
    const todas = [...IDS_HEROIS.flatMap((id) => s.herois[id].equip[tipo] ?? []), ...s.inventario.filter((i) => i.slot === tipo)];
    for (const forca of [efeitoItem, (i: Item) => bonusItem({ ...i, melhoria: 0 })])
      for (const i of [...todas].sort((a, b) => forca(b) - forca(a)).slice(0, IDS_HEROIS.length)) guardadas.add(i.id);
  }
  return s.inventario.filter((i) => i.melhoria === 0 && !guardadas.has(i.id)).sort((a, b) => bonusItem(a) - bonusItem(b));
}

export const custoDaFusao = (s: GameState, r: RaridadeFundivel): number => Math.ceil(FUSAO_POR_ANDAR[r] * recorde(s));

/** O tipo em que o grupo está mais fraco. Conta a mochila: o que acabou de sair do fogo já não falta. */
export function tipoQueFalta(s: GameState): Slot {
  // a força somada do que o grupo inteiro vestiria hoje
  const forca = (t: Slot) => {
    const todas = [...IDS_HEROIS.flatMap((id) => s.herois[id].equip[t] ?? []), ...s.inventario.filter((i) => i.slot === t)];
    return todas.map(bonusItem).sort((a, b) => b - a).slice(0, IDS_HEROIS.length).reduce((x, y) => x + y, 0);
  };
  return TIPOS.reduce((a, b) => (forca(b) < forca(a) ? b : a));
}

/** Uma fusão, se der (rascunho mutável). */
function umaFusao(s: GameState, r: RaridadeFundivel, tipo: Slot | '', rng: Rng, eventos: EventoJogo[]): Item | null {
  const custo = custoDaFusao(s, r);
  if (s.fragmentos < custo) return null;
  const entram = pecasParadas(s).filter((i) => i.raridade === r).slice(0, PECAS_NA_FUSAO);
  if (entram.length < PECAS_NA_FUSAO) return null;
  const ids = new Set(entram.map((i) => i.id));
  s.inventario = s.inventario.filter((i) => !ids.has(i.id));
  s.fragmentos -= custo;
  const item = gerarItem(s, recorde(s), false, rng, raridadeSeguinte(r), tipo || tipoQueFalta(s));
  // direto na mochila: com ela cheia, receber uma peça desmontaria outra
  s.inventario.push(item);
  s.estatisticas.itensObtidos++;
  if (item.raridade === 'lendario') s.estatisticas.lendariosObtidos++;
  eventos.push({ tipo: 'fundiu', item });
  return item;
}

export interface Fusao {
  estado: GameState;
  eventos: EventoJogo[];
  itens: Item[]; // o que saiu e continua na mochila
  usadas: number; // peças que já existiam e foram para o fogo
}

/** Funde cinco peças de uma raridade ou, com 'tudo', tudo o que está parado, da raridade mais baixa para a mais alta. */
export function fundir(estado: GameState, r: RaridadeFundivel | 'tudo', tipo: Slot | '', rng: Rng = Math.random): Fusao {
  const nada: Fusao = { estado, eventos: [], itens: [], usadas: 0 };
  if (!bancadaAberta(estado)) return nada;
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [];
  const feitas: Item[] = [];
  for (const q of r === 'tudo' ? FUNDIVEIS : [r]) {
    while (feitas.length < FUSOES_POR_VEZ_MAX) {
      const item = umaFusao(s, q, tipo, rng, eventos);
      if (!item) break;
      feitas.push(item);
      if (r !== 'tudo') break;
    }
  }
  if (feitas.length === 0) return nada;
  const ficaram = new Set(s.inventario.map((i) => i.id));
  return { estado: s, eventos, itens: feitas.filter((i) => ficaram.has(i.id)), usadas: estado.inventario.filter((i) => !ficaram.has(i.id)).length };
}

/** Uma fusão por vez, da raridade mais baixa para a mais alta, só quando custa uma fração pequena dos fragmentos. */
export function fundirBarato(estado: GameState, eventos: EventoJogo[], rng: Rng = Math.random): GameState {
  if (!bancadaAberta(estado) || estado.inventario.length < PECAS_NA_FUSAO) return estado;
  for (const r of FUNDIVEIS) {
    if (custoDaFusao(estado, r) > estado.fragmentos * FUSAO_SOZINHA_PARTE) continue;
    const f = fundir(estado, r, '', rng);
    if (f.usadas === 0) continue;
    // só o que é notícia faz barulho
    eventos.push(...f.eventos.filter((e) => e.tipo === 'fundiu' && e.item.raridade === 'lendario'));
    return f.estado;
  }
  return estado;
}
