// Entrada direta: a subida começa na metade do recorde, com o ouro e os instrumentos do trecho que ficou para trás.
import { ANDAR_INSTRUMENTOS, INTERVALO_REGENTE, MONSTROS_POR_ANDAR } from './config';
import { ganharInstrumento } from './instrumentos';
import { ehAndarChefe, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { andarDaEntrada } from './pauta';
import type { EventoJogo, GameState } from './types';

/** O ouro que os andares de 1 até este teriam pagado ao grupo de agora. */
export function ouroDoTrecho(s: GameState, ate: number): number {
  let total = 0;
  for (let a = s.andarAtual; a < ate; a++) total += ouroInimigo(s, a, ehAndarChefe(a)) * (ehAndarChefe(a) ? 1 : MONSTROS_POR_ANDAR);
  return total;
}

/** Leva o grupo direto, se a pessoa pediu e já pode (rascunho mutável). Os refrões do trecho chegam sozinhos pelo andar. */
export function entrarDireto(s: GameState, eventos: EventoJogo[]): void {
  const andar = s.musica.direto && s.desafio === '' ? andarDaEntrada(s) : null;
  if (andar === null || andar <= s.andarAtual) return;
  ganharOuro(s, ouroDoTrecho(s, andar));
  for (let a = ANDAR_INSTRUMENTOS; a < andar; a += INTERVALO_REGENTE) ganharInstrumento(s, a, eventos);
  s.andarAtual = s.andarMax = andar;
  eventos.push({ tipo: 'entradaDireta', andar });
}
