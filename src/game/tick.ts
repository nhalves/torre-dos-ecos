import { calcularOuroPorSegundo } from './acampamento';
import { passoCombate, type Rng } from './combate';
import { PASSO_MAX_TICK_S } from './config';
import { passarExpedicoes } from './expedicoes';
import { ganharOuro } from './ouro';
import { atualizarProgressoRascunho } from './progresso';
import { clonarEstado } from './estado';
import type { EventoJogo, GameState } from './types';

export type { Rng };

/** Avança um passo (dt ≤ PASSO_MAX_TICK_S) sobre um rascunho mutável. */
function passo(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  s.estatisticas.tempoJogadoS += dt;
  ganharOuro(s, calcularOuroPorSegundo(s) * dt);
  passoCombate(s, dt, rng, eventos);
  passarExpedicoes(s, dt, eventos);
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
  atualizarProgressoRascunho(s, rng, eventos);
  return { estado: s, eventos };
}
