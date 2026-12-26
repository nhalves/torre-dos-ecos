import { calcularOuroPorSegundo } from './acampamento';
import { sortearHistorias } from './ausencia';
import { BONUS_RONDA, BONUS_SONHO, HORAS_PACIENCIA, MINUTO_HORAS, OFFLINE_FRACAO_COMBATE, OFFLINE_MAX_HORAS, TEMPO_ENTRE_MONSTROS_S } from './config';
import { andarNaVolta, ouroDoTrecho, subirNaAusencia } from './entrada';
import { clonarEstado } from './estado';
import { passarExpedicoes } from './expedicoes';
import { calcularDPS } from './herois';
import { mercadorConhecido, passarMercador } from './mercador';
import { hpMonstro, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import { minutoGuardado } from './reflexos';
import { bonusVila } from './vila';
import type { Expedicao, GameState } from './types';

export interface GanhosOffline {
  segundosFora: number; // tempo real fora
  segundos: number; // tempo considerado (limitado)
  limiteS: number;
  ouroAcampamento: number;
  ouroCombate: number;
  abates: number;
  andar: number; // o mais alto da subida quando a pessoa volta
  andares: number; // quantos o grupo subiu enquanto isso
  ouroSubida: number; // dos andares subidos
  total: number;
  historias: string[]; // o que o grupo conta na volta
}

export function limiteOfflineS(s: GameState): number {
  return (OFFLINE_MAX_HORAS + HORAS_PACIENCIA * s.arvoreEcos.paciencia + (minutoGuardado(s) ? MINUTO_HORAS : 0)) * 3600;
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
 * Ganhos offline (GDD §9): ouro do acampamento × tempo + 50% (mais com Sonho) do ouro dos monstros que o grupo
 * derrotaria no andar atual, sem gerar itens. Depois do primeiro Sino o grupo também sobe com o eco, até
 * perto de onde a última subida terminou, e junta o ouro desses andares.
 */
export function calcularGanhosOffline(s: GameState, segundosFora: number, rng: () => number = Math.random): GanhosOffline {
  const limiteS = limiteOfflineS(s);
  const segundos = Math.min(seguro(segundosFora), limiteS);
  const fogueira = 1 + bonusVila(s, 'fogueira');
  const ouroAcampamento = seguro(calcularOuroPorSegundo(s) * segundos * fogueira);
  // usa o monstro normal do andar atual (mesmo se for andar de chefe)
  const dps = calcularDPS(s) * (s.arvoreEcos.ronda > 0 ? 1 + BONUS_RONDA : 1);
  let abates = 0;
  let ouroCombate = 0;
  if (dps > 0 && segundos > 0) {
    const tempoPorAbate = hpMonstro(s.andarAtual) / dps + TEMPO_ENTRE_MONSTROS_S;
    abates = Math.floor(segundos / tempoPorAbate);
    ouroCombate = seguro(abates * ouroInimigo(s, s.andarAtual, false) * (OFFLINE_FRACAO_COMBATE + BONUS_SONHO * s.arvoreEcos.sonho) * fogueira);
  }
  const andar = andarNaVolta(s, segundos);
  const ouroSubida = seguro(ouroDoTrecho(s, andar));
  return {
    segundosFora: seguro(segundosFora),
    segundos,
    limiteS,
    ouroAcampamento,
    ouroCombate,
    abates: seguro(abates),
    andar,
    andares: andar - s.andarMax,
    ouroSubida,
    total: seguro(ouroAcampamento + ouroCombate + ouroSubida),
    historias: sortearHistorias(s, seguro(segundosFora), rng),
  };
}

export function aplicarGanhosOffline(estado: GameState, g: GanhosOffline, rng: () => number = Math.random): GameState {
  const s = clonarEstado(estado);
  ganharOuro(s, g.total);
  subirNaAusencia(s, g.andar, rng);
  s.estatisticas.monstrosDerrotados += g.abates;
  for (const id of g.historias) if (!s.historias.includes(id)) s.historias.push(id);
  passarExpedicoes(s, g.segundosFora, []); // sem o limite de horas: quem viajou não depende dele
  passarMercador(s, g.segundosFora, rng, []);
  return s;
}

/** Quem termina a viagem durante a ausência (ou já tinha terminado antes dela). */
export function chegaramNaVolta(s: GameState, g: GanhosOffline): Expedicao[] {
  return aplicarGanhosOffline(s, g).expedicoes.filter((e) => e.resta <= 0);
}

/** A mercadora chega durante a ausência. */
export function mercadorNaVolta(s: GameState, g: GanhosOffline): boolean {
  return mercadorConhecido(s) && s.mercador.volta <= g.segundosFora;
}
