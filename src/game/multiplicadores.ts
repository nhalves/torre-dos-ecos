import { BONUS_GANANCIA, BONUS_POR_ECO } from './config';
import type { GameState } from './types';

/** Bônus de +5% por Eco não gasto (dano e ouro). */
export function multEcos(s: GameState): number {
  return 1 + BONUS_POR_ECO * s.ecos;
}

/** Multiplicador global de ouro (vale para acampamento e monstros). */
export function multOuroGlobal(s: GameState): number {
  return multEcos(s) * (1 + BONUS_GANANCIA * s.arvoreEcos.ganancia);
}
