// O que as noites na estrada mudam na torre: força para o grupo e um costume de cada cidade.
import { PREMIO_NOITE } from './config';
import type { CidadeId, GameState } from './types';

export const noitesVencidas = (s: GameState): number => Object.values(s.estrada.noites).reduce((t, n) => t + n, 0);

/** Quantas vezes mais forte o grupo volta para a torre. */
export const multEstrada = (s: GameState): number => PREMIO_NOITE ** noitesVencidas(s);

/** A primeira noite vencida já ensina o costume da cidade. */
export const temCostume = (s: GameState, id: CidadeId): boolean => s.estrada.noites[id] > 0;
