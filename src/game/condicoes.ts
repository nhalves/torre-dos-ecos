import type { CondicaoId, GameState } from './types';

/** A condição vale na tentativa da torre da semana em andamento. */
export const temCondicao = (s: GameState, id: CondicaoId): boolean => s.tentativa !== null && s.tentativa.condicoes.includes(id);

/** Ninguém constrói: o desafio mandou, ou a torre da semana não tem vila. */
export const vilaParada = (s: GameState): boolean => s.desafio === 'longe' || s.tentativa !== null;
