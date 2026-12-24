// A boa hora de tocar o Sino: pouco depois de passar do recorde. Esperar mais rende menos do que recomeçar.
import { ANDAR_PRESTIGIO, SINO_BOA_HORA_S } from './config';
import { prestigioLiberado } from './prestigio';
import type { EventoJogo, GameState } from './types';

export type HoraDoSino =
  | { fase: 'cedo'; recorde: number } // ainda refazendo o caminho
  | { fase: 'quase'; faltaS: number } // passou do recorde há pouco
  | { fase: 'boa' };

/** Em que ponto a subida está, ou null se o Sino está fechado ou se a subida é um desafio, que tem metas próprias. */
export function horaDoSino(s: GameState): HoraDoSino | null {
  if (!prestigioLiberado(s) || s.desafio !== '') return null;
  const recorde = s.refroes.recorde; // o de quando a subida começou, e só o deste Sino: a fornalha o apaga
  if (recorde < ANDAR_PRESTIGIO) return { fase: 'boa' };
  if (s.andarMax <= recorde) return { fase: 'cedo', recorde };
  return s.alemDoRecordeS >= SINO_BOA_HORA_S ? { fase: 'boa' } : { fase: 'quase', faltaS: SINO_BOA_HORA_S - s.alemDoRecordeS };
}

export const boaHoraDoSino = (s: GameState): boolean => horaDoSino(s)?.fase === 'boa';

/** Conta o tempo de luta depois do recorde e avisa uma vez, na hora (rascunho mutável). */
export function passarHoraDoSino(s: GameState, dt: number, jaEraBoa: boolean, eventos: EventoJogo[]): void {
  if (s.andarMax > s.refroes.recorde) s.alemDoRecordeS += dt;
  if (!jaEraBoa && boaHoraDoSino(s)) eventos.push({ tipo: 'boaHoraDoSino' });
}
