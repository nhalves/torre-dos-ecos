// Entrada direta: a subida começa perto do recorde, com o ouro e os instrumentos do trecho que ficou para trás.
import { iniciarInimigo } from './combate';
import { ANDAR_CONCERTOS, ANDAR_INSTRUMENTOS, ANDAR_REGENTE, AUSENCIA_ALCANCE, AUSENCIA_ANDARES_POR_HORA, INTERVALO_REGENTE, OURO_MAXIMO, VOLTA_COM_JANELA_S } from './config';
import { finalVisto } from './desafios';
import { ganharInstrumento } from './instrumentos';
import { ehAndarChefe, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { afinarNoBis, andarDaEntrada } from './pauta';
import { monstrosPorAndar } from './refroes';
import type { EventoJogo, GameState } from './types';

/** O ouro que os andares de 1 até este teriam pagado ao grupo de agora. */
export function ouroDoTrecho(s: GameState, ate: number): number {
  let total = 0;
  for (let a = s.andarMax; a < ate; a++) total += ouroInimigo(s, a, ehAndarChefe(a)) * (ehAndarChefe(a) ? 1 : monstrosPorAndar(s));
  return Math.min(OURO_MAXIMO, total);
}

/** Põe o grupo neste andar com os instrumentos e os bis do trecho pulado (rascunho mutável). Devolve quantas frases os bis afinaram. */
function levarAte(s: GameState, andar: number, eventos: EventoJogo[]): number {
  const de = s.andarMax;
  for (let a = ANDAR_INSTRUMENTOS; a < andar; a += INTERVALO_REGENTE) if (a >= de) ganharInstrumento(s, a, eventos);
  // as plateias do caminho já conhecem o grupo: cada concerto pulado vale o bis
  let bis = 0;
  for (let a = ANDAR_CONCERTOS; a < andar; a += INTERVALO_REGENTE) if (a >= de && s.musica.concertos.includes(a)) bis += afinarNoBis(s).length;
  s.andarAtual = s.andarMax = andar;
  return bis;
}

/** Leva o grupo direto, se a pessoa pediu e já pode (rascunho mutável). Os refrões do trecho chegam sozinhos pelo andar. */
export function entrarDireto(s: GameState, eventos: EventoJogo[]): void {
  const andar = s.musica.direto && s.desafio === '' ? andarDaEntrada(s) : null;
  if (andar === null || andar <= s.andarAtual) return;
  ganharOuro(s, ouroDoTrecho(s, andar));
  eventos.push({ tipo: 'entradaDireta', andar, bis: levarAte(s, andar, eventos) });
}

// ---------- A subida de quem está fora ----------

/** O andar mais alto a que a ausência leva, com o eco de uma subida que terminou neste andar. */
export function alcanceDaAusencia(s: GameState, andarDoEco: number): number {
  const alcance = Math.floor(andarDoEco * AUSENCIA_ALCANCE);
  // quem ainda tem voz para buscar não passa por cima dos andares da Regente
  return finalVisto(s) ? alcance : Math.min(alcance, ANDAR_REGENTE - 1);
}

/**
 * Até onde o grupo sobe sozinho em uma ausência deste tamanho, seguindo o eco da subida anterior.
 * Nunca chega perto do recorde: os andares novos esperam a pessoa.
 */
export function andarNaVolta(s: GameState, segundos: number): number {
  const parado = s.ecoAnterior.dps <= 0 || s.desafio !== '' || s.tentativa !== null || s.camaras.luta !== null || !s.combate.autoSubir;
  if (parado || !(segundos >= VOLTA_COM_JANELA_S)) return s.andarMax;
  const andar = Math.min(alcanceDaAusencia(s, s.ecoAnterior.andar), s.andarMax + Math.floor((segundos / 3600) * AUSENCIA_ANDARES_POR_HORA));
  return Math.max(s.andarMax, ehAndarChefe(andar) ? andar - 1 : andar);
}

/** O grupo já está no andar em que a volta o encontrou (rascunho mutável). O ouro do trecho vem na conta da ausência. */
export function subirNaAusencia(s: GameState, andar: number, rng: () => number): void {
  if (andar <= s.andarMax || s.camaras.luta) return;
  levarAte(s, andar, []);
  s.monstrosNoAndar = 0;
  iniciarInimigo(s, rng, []);
}
