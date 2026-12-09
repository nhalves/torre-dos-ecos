import type { HeroiEstado } from './types';

/** Multiplicador de dano vindo do equipamento do herói (preenchido na fase 4). */
export function multDanoEquipamento(_h: HeroiEstado): number {
  return 1;
}

/** Multiplicador de ouro por monstro vindo dos amuletos do grupo (preenchido na fase 4). */
export function multOuroAmuletos(_s: import('./types').GameState): number {
  return 1;
}
