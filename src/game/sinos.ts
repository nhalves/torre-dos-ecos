// Qual fala da Regente acompanha este toque do Sino.
import { finalVisto } from './desafios';
import { SINO_ANTES, SINO_DEPOIS_DELA, SINO_DEPOIS_DO_FINAL, SINO_DEPOIS_DO_MINUTO, SINO_OCASIOES, type FalaDoSino } from './data/sinos';
import { minutoGuardado } from './reflexos';
import type { GameState } from './types';

/** As falas do ponto em que a história está. */
function faseDaHistoria(s: GameState): FalaDoSino[] {
  if (minutoGuardado(s)) return SINO_DEPOIS_DO_MINUTO;
  if (finalVisto(s)) return SINO_DEPOIS_DO_FINAL;
  return s.cenas.includes('verdade') ? SINO_DEPOIS_DELA : SINO_ANTES;
}

/** Uma ocasião ainda não contada vem primeiro. Depois as da fase, em ordem, e por fim elas se repetem. */
export function falaDoSino(s: GameState, agora: number): FalaDoSino {
  const nova = (f: FalaDoSino) => !s.falasDoSino.includes(f.id);
  const fase = faseDaHistoria(s);
  return SINO_OCASIOES.find((f) => nova(f) && f.quando!(s, agora)) ?? fase.find(nova) ?? fase[s.estatisticas.prestigios % fase.length];
}
