// Timbres: o que a peça traz, o que a pessoa guardou desmontando e o que está gravado em cada herói.
import { ANDAR_TIMBRES, GRAVAR_POR_ANDAR, TIMBRE_COPIAS, TIMBRE_VALE } from './config';
import { IDS_HEROIS } from './data/herois';
import { TIMBRE_POR_ID, timbresDo } from './data/timbres';
import { clonarEstado } from './estado';
import type { GameState, HeroiId, Item, Slot, TimbreId } from './types';

const recorde = (s: GameState) => Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);

/** Na torre da semana todos sobem com o mesmo grupo: lá os timbres calam. */
export const timbresAbertos = (s: GameState): boolean => !s.tentativa && recorde(s) >= ANDAR_TIMBRES;

/** O timbre que a peça traz de nascença. Sai do número dela, então as peças de antes da 8.2 também têm um. */
export function timbreDaPeca(item: Item): TimbreId | null {
  if (item.raridade !== 'epico' && item.raridade !== 'lendario') return null;
  let n = 0;
  for (const c of item.id) n = (n * 31 + c.charCodeAt(0)) % 1_000_003;
  const lista = timbresDo(item.slot);
  return lista[n % lista.length].id;
}

/** De 1 a 5. Quem nunca guardou o timbre ouve o da peça no grau 1. */
export function grauDoTimbre(s: GameState, id: TimbreId): number {
  return Math.max(1, TIMBRE_COPIAS.filter((n) => s.timbres[id] >= n).length);
}

export const timbreGuardado = (s: GameState, id: TimbreId): boolean => s.timbres[id] > 0;

/** Quantas cópias pedem o próximo grau, ou null no último. */
export const proximoGrau = (s: GameState, id: TimbreId): number | null => TIMBRE_COPIAS.find((n) => s.timbres[id] < n) ?? null;

/** Uma peça deixou de existir: o timbre dela fica (rascunho mutável). */
export function guardarTimbre(s: GameState, item: Item): void {
  const id = timbreDaPeca(item);
  if (id) s.timbres[id] += TIMBRE_VALE[item.raridade === 'lendario' ? 'lendario' : 'epico'];
}

/** O que soa neste herói: o gravado ou, sem ele, o da própria peça. Só peças Épicas e Lendárias soam. */
export function timbreDoHeroi(s: GameState, heroi: HeroiId, slot: Slot): TimbreId | null {
  const item = s.herois[heroi].equip[slot];
  const daPeca = item && timbreDaPeca(item);
  return daPeca ? s.herois[heroi].gravados[slot] || daPeca : null;
}

/** Força do timbre neste herói agora; 0 se ele não o tem. */
export function forcaDoTimbre(s: GameState, heroi: HeroiId, id: TimbreId): number {
  if (!timbresAbertos(s) || s.desafio === 'maos' || s.herois[heroi].nivel <= 0) return 0;
  const def = TIMBRE_POR_ID[id];
  return timbreDoHeroi(s, heroi, def.slot) === id ? def.forca[grauDoTimbre(s, id) - 1] : 0;
}

export const somaDoTimbre = (s: GameState, id: TimbreId): number => IDS_HEROIS.reduce((soma, h) => soma + forcaDoTimbre(s, h, id), 0);

export const precoDeGravar = (s: GameState): number => Math.ceil(GRAVAR_POR_ANDAR * recorde(s));

/** Grava um timbre guardado no herói. Fica com ele, mesmo que troque de peça. */
export function gravarTimbre(estado: GameState, heroi: HeroiId, id: TimbreId): GameState {
  const { slot } = TIMBRE_POR_ID[id];
  const preco = precoDeGravar(estado);
  if (!timbresAbertos(estado) || !timbreGuardado(estado, id) || estado.herois[heroi].gravados[slot] === id || estado.fragmentos < preco) return estado;
  const s = clonarEstado(estado);
  s.fragmentos -= preco;
  s.herois[heroi].gravados[slot] = id;
  return s;
}
