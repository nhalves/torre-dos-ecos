// Desafios da praça: subidas com uma regra a mais, abertas pelo final da história.
import { DESAFIO_PARTES } from './config';
import { temCondicao } from './condicoes';
import { DESAFIO_POR_ID } from './data/desafios';
import { VOZES } from './data/regente';
import { clonarEstado } from './estado';
import type { DesafioId, EventoJogo, GameState, HeroiId } from './types';

/** Todas as vozes devolvidas: a história terminou e a praça começa a pedir. */
export function finalVisto(s: GameState): boolean {
  return s.vozes >= VOZES.length;
}

/** Os andares das três metas. Para quem já foi longe elas sobem junto: uma meta que se alcança dormindo não é desafio. */
export function metasDoDesafio(s: GameState, id: DesafioId): number[] {
  const d = DESAFIO_POR_ID[id];
  if (d.fixas) return d.metas;
  // durante o desafio vale o recorde com que a subida começou: a meta não foge de quem corre atrás dela
  const recorde = s.desafio === id ? s.refroes.recorde : s.metal.recorde;
  return d.metas.map((m, i) => Math.max(m, Math.round((recorde * DESAFIO_PARTES[i]) / 10) * 10));
}

/** Andar da próxima meta, ou null se não falta nenhuma. */
export function proximaMeta(s: GameState, id: DesafioId): number | null {
  return metasDoDesafio(s, id)[s.desafiosFeitos[id]] ?? null;
}

const TRIO: HeroiId[] = ['bruna', 'ravi', 'lucia'];

/** Em Três vozes e em Só três vozes, os outros três não podem ser recrutados. */
export function foraDoDesafio(s: GameState, id: HeroiId): boolean {
  if (temCondicao(s, 'trio')) return s.herois[id].nivel <= 0;
  return s.desafio === 'tres' && !TRIO.includes(id);
}

/** Confere as metas ao chegar mais alto (rascunho mutável). O prêmio vale na hora e a subida continua. */
export function conferirDesafio(s: GameState, eventos: EventoJogo[]): void {
  const id = s.desafio;
  if (id === '') return;
  for (let meta = proximaMeta(s, id); meta !== null && s.andarMax >= meta; meta = proximaMeta(s, id)) {
    s.desafiosFeitos[id]++;
    eventos.push({ tipo: 'desafio', id, meta });
  }
}

/** Larga a regra no meio do caminho. A subida segue normal. */
export function desistirDoDesafio(estado: GameState): GameState {
  if (estado.desafio === '') return estado;
  const s = clonarEstado(estado);
  s.desafio = '';
  return s;
}
