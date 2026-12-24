// Refundir o Sino: o segundo recomeço. Todos os Ecos e a partitura voltam ao fogo e viram Bronze.
import { ANDAR_REFUNDIR, BONUS_ECOS_BRONZE, BRONZE_ANDAR_DESCONTO, BRONZE_DIVISOR, MEMORIA_BONUS_BRONZE } from './config';
import { METAIS, METAL_POR_ID } from './data/metal';
import type { GameState, MetalId } from './types';
import { regiaoCompleta } from './memorias';
import { clonarEstado } from './estado';

/** Cada Bronze já ganho, gasto ou não, aumenta os Ecos de toda badalada. */
export const multEcosDoBronze = (s: GameState): number => 1 + BONUS_ECOS_BRONZE * s.metal.total;

/** Bronze de quem refundir tendo chegado a este andar desde a última fundição. */
export function bronzeNoAndar(s: GameState, andar: number): number {
  if (andar < ANDAR_REFUNDIR) return 0;
  return Math.floor((andar - BRONZE_ANDAR_DESCONTO) / BRONZE_DIVISOR) + (regiaoCompleta(s, 7) ? MEMORIA_BONUS_BRONZE : 0);
}

export const bronzeAoRefundir = (s: GameState): number => bronzeNoAndar(s, s.metal.recorde);

/** Primeiro andar que rende mais Bronze que o recorde de agora. */
export function proximoAndarComMaisBronze(s: GameState): number {
  if (s.metal.recorde < ANDAR_REFUNDIR) return ANDAR_REFUNDIR;
  return (Math.floor(s.metal.recorde / BRONZE_DIVISOR) + 1) * BRONZE_DIVISOR;
}

export function custoMetal(s: GameState, id: MetalId): number {
  const m = METAL_POR_ID[id];
  return m.custo + m.cresce * s.metal.compras[id];
}

export function metalNoMaximo(s: GameState, id: MetalId): boolean {
  const { max } = METAL_POR_ID[id];
  return max !== null && s.metal.compras[id] >= max;
}

export function podeComprarMetal(s: GameState, id: MetalId): boolean {
  return !metalNoMaximo(s, id) && s.metal.bronze >= custoMetal(s, id);
}

export function comprarMetal(estado: GameState, id: MetalId): GameState {
  if (!podeComprarMetal(estado, id)) return estado;
  const s = clonarEstado(estado);
  s.metal.bronze -= custoMetal(s, id);
  s.metal.compras[id]++;
  return s;
}

/** Algo na bancada cabe no bolso. */
export const temMetalParaComprar = (s: GameState): boolean => METAIS.some((m) => podeComprarMetal(s, m.id));
