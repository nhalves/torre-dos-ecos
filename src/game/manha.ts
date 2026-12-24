// As janelas do Dia Seguinte: cada chefe novo de lá acorda uma casa, para sempre.
import { ANDAR_MANHA, INTERVALO_CHEFE, JANELA_DANO } from './config';
import type { GameState } from './types';

/** Quantas janelas o recorde já abriu. */
export const janelasAbertas = (recorde: number): number => Math.max(0, Math.floor((recorde - 1 - ANDAR_MANHA) / INTERVALO_CHEFE));

/** Dano do grupo pelas janelas abertas. */
export const multJanelas = (s: GameState): number => (s.tentativa ? 1 : JANELA_DANO ** janelasAbertas(s.estatisticas.andarMaxHistorico));
