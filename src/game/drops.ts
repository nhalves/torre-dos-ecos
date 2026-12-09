import type { Rng } from './combate';
import type { EventoJogo, GameState } from './types';

/** Chamado a cada inimigo derrotado (drops de equipamento entram na fase 4). */
export function aoDerrotarInimigo(_s: GameState, _chefe: boolean, _rng: Rng, _eventos: EventoJogo[]): void {}
