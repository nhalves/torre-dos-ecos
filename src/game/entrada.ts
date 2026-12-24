// Entrada direta: a subida começa perto do recorde, com o ouro e os instrumentos do trecho que ficou para trás.
import { ANDAR_CONCERTOS, ANDAR_INSTRUMENTOS, INTERVALO_REGENTE, OURO_MAXIMO } from './config';
import { ganharInstrumento } from './instrumentos';
import { ehAndarChefe, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { afinarNoBis, andarDaEntrada } from './pauta';
import { monstrosPorAndar } from './refroes';
import type { EventoJogo, GameState } from './types';

/** O ouro que os andares de 1 até este teriam pagado ao grupo de agora. */
export function ouroDoTrecho(s: GameState, ate: number): number {
  let total = 0;
  for (let a = s.andarAtual; a < ate; a++) total += ouroInimigo(s, a, ehAndarChefe(a)) * (ehAndarChefe(a) ? 1 : monstrosPorAndar(s));
  return Math.min(OURO_MAXIMO, total);
}

/** Leva o grupo direto, se a pessoa pediu e já pode (rascunho mutável). Os refrões do trecho chegam sozinhos pelo andar. */
export function entrarDireto(s: GameState, eventos: EventoJogo[]): void {
  const andar = s.musica.direto && s.desafio === '' ? andarDaEntrada(s) : null;
  if (andar === null || andar <= s.andarAtual) return;
  ganharOuro(s, ouroDoTrecho(s, andar));
  for (let a = ANDAR_INSTRUMENTOS; a < andar; a += INTERVALO_REGENTE) ganharInstrumento(s, a, eventos);
  // as plateias do caminho já conhecem o grupo: cada concerto pulado vale o bis
  let bis = 0;
  for (let a = ANDAR_CONCERTOS; a < andar; a += INTERVALO_REGENTE) if (s.musica.concertos.includes(a)) bis += afinarNoBis(s).length;
  s.andarAtual = s.andarMax = andar;
  eventos.push({ tipo: 'entradaDireta', andar, bis });
}
