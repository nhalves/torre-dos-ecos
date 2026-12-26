import { calcularOuroPorSegundo } from './acampamento';
import { passoCombate, type Rng } from './combate';
import { PASSO_MAX_TICK_S } from './config';
import { passarExpedicoes } from './expedicoes';
import { boaHoraDoSino, passarHoraDoSino } from './horaDoSino';
import { passarMercador } from './mercador';
import { ganharOuro } from './ouro';
import { andarMusica } from './pauta';
import { prepararOferta } from './refroes';
import { passarTentativa } from './semana';
import { atualizarProgressoRascunho } from './progresso';
import { agirSozinho } from './automatico';
import { passarCanja } from './canja';
import { clonarEstado } from './estado';
import { prepararToada } from './toadas';
import type { EventoJogo, GameState } from './types';

export type { Rng };

/** Avança um passo (dt ≤ PASSO_MAX_TICK_S) sobre um rascunho mutável. */
function passo(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[], lutaParada: boolean): void {
  s.estatisticas.tempoJogadoS += dt;
  ganharOuro(s, calcularOuroPorSegundo(s) * dt);
  if (s.tentativa) return passoTentativa(s, dt, rng, eventos, lutaParada);
  if (lutaParada) andarMusica(s, dt, eventos);
  else {
    const eraBoa = boaHoraDoSino(s);
    passoCombate(s, dt, rng, eventos);
    passarHoraDoSino(s, dt, eraBoa, eventos);
  }
  if (!lutaParada) passarCanja(s, dt, rng, eventos);
  passarExpedicoes(s, dt, eventos);
  passarMercador(s, dt, rng, eventos);
}

/** Na torre da semana só a luta anda, e só enquanto o relógio dela durar. */
function passoTentativa(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[], parada: boolean): void {
  const uso = Math.min(dt, s.tentativa?.resta ?? 0);
  if (parada || uso <= 0) return;
  passoCombate(s, uso, rng, eventos);
  passarTentativa(s, uso, eventos);
}

/** Avança o jogo `dtSegundos`, em passos de no máximo 1 s. Função pura. Com `lutaParada`, só a vila e as viagens andam. */
export function tick(estado: GameState, dtSegundos: number, rng: Rng = Math.random, lutaParada = false): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!Number.isFinite(dtSegundos) || dtSegundos <= 0) return { estado, eventos };
  const s = clonarEstado(estado);
  let restante = dtSegundos;
  while (restante > 0) {
    const dt = Math.min(PASSO_MAX_TICK_S, restante);
    passo(s, dt, rng, eventos, lutaParada);
    restante -= dt;
  }
  prepararOferta(s, rng, eventos);
  prepararToada(s, rng, eventos);
  atualizarProgressoRascunho(s, rng, eventos);
  // uma vez por segundo de jogo, e nunca com a luta parada
  const virou = Math.floor(s.estatisticas.tempoJogadoS) !== Math.floor(estado.estatisticas.tempoJogadoS);
  return { estado: virou && !lutaParada ? agirSozinho(s, eventos) : s, eventos };
}
