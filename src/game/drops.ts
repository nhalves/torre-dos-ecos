import type { Rng } from './combate';
import { tentarDrop } from './itens';
import type { EventoJogo, GameState } from './types';

/** Chamado a cada inimigo derrotado: sorteia equipamento. */
export function aoDerrotarInimigo(s: GameState, chefe: boolean, rng: Rng, eventos: EventoJogo[]): void {
  if (s.tentativa) return; // nada do grupo emprestado fica com a pessoa
  tentarDrop(s, chefe, rng, eventos);
}
