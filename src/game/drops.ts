import type { Rng } from './combate';
import { tentarDrop } from './itens';
import type { EventoJogo, GameState } from './types';

/** Chamado a cada inimigo derrotado: sorteia equipamento. */
export function aoDerrotarInimigo(s: GameState, chefe: boolean, rng: Rng, eventos: EventoJogo[]): void {
  tentarDrop(s, chefe, rng, eventos);
}
