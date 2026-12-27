// A boa hora de tocar o Sino: quando um chefe acima do recorde segura o grupo, ou depois de um tempo além dele. Quem demora mais leva mais Ecos, até um limite.
import { ANDAR_PRESTIGIO, ESPERA_MAX, QUEDAS_PARA_O_SINO, SINO_BOA_HORA_S } from './config';
import { multDaEspera, prestigioLiberado } from './prestigio';
import type { EventoJogo, GameState } from './types';

export type HoraDoSino =
  | { fase: 'cedo'; recorde: number } // ainda refazendo o caminho
  | { fase: 'quase'; faltaS: number } // passou do recorde há pouco
  | { fase: 'boa'; vezes: number; cheio: boolean; preso: number }; // vezes = quanto a espera multiplica os Ecos

/** O andar do chefe que venceu o grupo vezes seguidas lá em cima, ou 0. */
export const chefeQueSegura = (s: GameState): number => (s.combate.quedas >= QUEDAS_PARA_O_SINO && s.combate.quedaAndar >= s.andarMax ? s.combate.quedaAndar : 0);

/** Em que ponto a subida está, ou null se o Sino está fechado ou se a subida é um desafio, que tem metas próprias. */
export function horaDoSino(s: GameState): HoraDoSino | null {
  if (!prestigioLiberado(s) || s.desafio !== '') return null;
  const recorde = s.refroes.recorde; // o de quando a subida começou, e só o deste Sino: a fornalha o apaga
  const preso = chefeQueSegura(s);
  // na primeira subida, o chefe do andar 30 vem antes: vencer ou ser barrado por ele é que faz a hora
  if (recorde < ANDAR_PRESTIGIO) return preso > 0 || s.andarMax > ANDAR_PRESTIGIO ? { fase: 'boa', vezes: 1, cheio: false, preso } : { fase: 'cedo', recorde: ANDAR_PRESTIGIO };
  if (s.andarMax <= recorde) return { fase: 'cedo', recorde };
  return preso > 0 || s.alemDoRecordeS >= SINO_BOA_HORA_S ? { fase: 'boa', vezes: multDaEspera(s), cheio: multDaEspera(s) >= ESPERA_MAX, preso } : { fase: 'quase', faltaS: SINO_BOA_HORA_S - s.alemDoRecordeS };
}

/** Os Ecos da espera chegaram ao limite: ficar mais não rende mais. */
export const sinoCheio = (s: GameState): boolean => {
  const h = horaDoSino(s);
  return h?.fase === 'boa' && h.cheio;
};

export const boaHoraDoSino = (s: GameState): boolean => horaDoSino(s)?.fase === 'boa';

/** Conta o tempo de luta depois do recorde e avisa na boa hora e quando a espera chega ao limite (rascunho mutável). */
export function passarHoraDoSino(s: GameState, dt: number, jaEraBoa: boolean, eventos: EventoJogo[]): void {
  const jaCheio = sinoCheio(s);
  if (s.andarMax > s.refroes.recorde) s.alemDoRecordeS += dt;
  if (!jaEraBoa && boaHoraDoSino(s)) eventos.push({ tipo: 'boaHoraDoSino', cheio: false });
  else if (!jaCheio && sinoCheio(s)) eventos.push({ tipo: 'boaHoraDoSino', cheio: true });
}
