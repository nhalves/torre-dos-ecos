import { calcularOuroPorSegundo } from './acampamento';
import { PASSO_MAX_TICK_S } from './config';
import { ganharOuro } from './ouro';
import { clonarEstado } from './estado';
import type { EventoJogo, GameState } from './types';

export type Rng = () => number;

/** Avança um passo (dt ≤ PASSO_MAX_TICK_S) sobre um rascunho mutável. */
function passo(s: GameState, dt: number, _rng: Rng, _eventos: EventoJogo[]): void {
  s.estatisticas.tempoJogadoS += dt;
  ganharOuro(s, calcularOuroPorSegundo(s) * dt);
}

/** Avança o jogo `dtSegundos`, em passos de no máximo 1 s. Função pura. */
export function tick(estado: GameState, dtSegundos: number, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!Number.isFinite(dtSegundos) || dtSegundos <= 0) return { estado, eventos };
  const s = clonarEstado(estado);
  let restante = dtSegundos;
  while (restante > 0) {
    const dt = Math.min(PASSO_MAX_TICK_S, restante);
    passo(s, dt, rng, eventos);
    restante -= dt;
  }
  return { estado: s, eventos };
}
