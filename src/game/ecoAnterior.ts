// O grupo fantasma da última subida: luta junto até perto de onde tinha chegado.
import { ECO_ALCANCE, ECO_CANSACO } from './config';
import { temRefrao } from './refroes';
import type { GameState } from './types';

/** Primeiro andar em que o eco já não ajuda (0 = não há eco; infinito com o refrão Eco fiel). */
export function limiteDoEco(s: GameState): number {
  if (s.desafio !== '' || s.camaras.luta) return 0; // nos desafios e nas câmaras o grupo está sozinho
  if (s.ecoAnterior.dps > 0 && temRefrao(s, 'ecoFiel')) return Infinity;
  return s.ecoAnterior.dps > 0 ? Math.floor(s.ecoAnterior.andar * ECO_ALCANCE) : 0;
}

/** 1 = força total; vai cansando nos últimos andares até sumir. */
export function forcaDoEco(s: GameState, andar = s.andarAtual): number {
  const limite = limiteDoEco(s);
  if (limite === Infinity) return 1;
  if (limite <= 1 || andar >= limite) return 0;
  return Math.min(1, (limite - andar) / Math.max(1, limite * ECO_CANSACO));
}

export function dpsDoEco(s: GameState): number {
  const r = s.ecoAnterior.dps * forcaDoEco(s);
  return Number.isFinite(r) && r > 0 ? r : 0;
}
