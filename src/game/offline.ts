import { calcularOuroPorSegundo } from './acampamento';
import { HORAS_PACIENCIA, OFFLINE_FRACAO_COMBATE, OFFLINE_MAX_HORAS, TEMPO_ENTRE_MONSTROS_S } from './config';
import { clonarEstado } from './estado';
import { passarExpedicoes } from './expedicoes';
import { calcularDPS } from './herois';
import { hpMonstro, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import type { GameState } from './types';

export interface GanhosOffline {
  segundosFora: number; // tempo real fora
  segundos: number; // tempo considerado (limitado)
  limiteS: number;
  ouroAcampamento: number;
  ouroCombate: number;
  abates: number;
  total: number;
}

export function limiteOfflineS(s: GameState): number {
  return (OFFLINE_MAX_HORAS + HORAS_PACIENCIA * s.arvoreEcos.paciencia) * 3600;
}

/** Tempo fora em segundos. Se o relógio voltou, não há ganho. */
export function tempoFora(agora: number, ultimoSave: number): number {
  if (!Number.isFinite(agora) || !Number.isFinite(ultimoSave) || agora <= ultimoSave) return 0;
  return (agora - ultimoSave) / 1000;
}

function seguro(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * Ganhos offline (GDD §9): ouro do acampamento × tempo + 50% do ouro dos monstros que o grupo
 * derrotaria no andar atual, sem subir de andar e sem gerar itens.
 */
export function calcularGanhosOffline(s: GameState, segundosFora: number): GanhosOffline {
  const limiteS = limiteOfflineS(s);
  const segundos = Math.min(seguro(segundosFora), limiteS);
  const ouroAcampamento = seguro(calcularOuroPorSegundo(s) * segundos);
  // usa o monstro normal do andar atual (mesmo se for andar de chefe)
  const dps = calcularDPS(s);
  let abates = 0;
  let ouroCombate = 0;
  if (dps > 0 && segundos > 0) {
    const tempoPorAbate = hpMonstro(s.andarAtual) / dps + TEMPO_ENTRE_MONSTROS_S;
    abates = Math.floor(segundos / tempoPorAbate);
    ouroCombate = seguro(abates * ouroInimigo(s, s.andarAtual, false) * OFFLINE_FRACAO_COMBATE);
  }
  return {
    segundosFora: seguro(segundosFora),
    segundos,
    limiteS,
    ouroAcampamento,
    ouroCombate,
    abates: seguro(abates),
    total: seguro(ouroAcampamento + ouroCombate),
  };
}

export function aplicarGanhosOffline(estado: GameState, g: GanhosOffline): GameState {
  const s = clonarEstado(estado);
  ganharOuro(s, g.total);
  s.estatisticas.monstrosDerrotados += g.abates;
  passarExpedicoes(s, g.segundosFora, []); // sem o limite de horas: quem viajou não depende dele
  return s;
}
