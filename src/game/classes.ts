// Classes: cada herói é promovido uma vez, para sempre, e segue um de dois caminhos.
import { ANDAR_PROMOCAO, FRAGMENTOS_PROMOCAO, LEMBRANCAS_PROMOCAO } from './config';
import { CLASSE_POR_ID } from './data/classes';
import { LEMBRANCAS } from './data/viagens';
import { clonarEstado } from './estado';
import type { ClasseId, GameState, HeroiId } from './types';

/** O caminho que o herói segue, ou null se ainda não foi promovido. */
export function classeDe(s: GameState, id: HeroiId): ClasseId | null {
  return s.classes.caminho[id] || null;
}

/** A classe está valendo: só com o herói no grupo desta subida. */
export function temClasse(s: GameState, classe: ClasseId): boolean {
  const { heroi } = CLASSE_POR_ID[classe];
  return s.classes.caminho[heroi] === classe && s.herois[heroi].nivel > 0;
}

export interface Requisitos {
  lembrancas: { tem: number; precisa: number };
  andar: { tem: number; precisa: number };
  fragmentos: { tem: number; precisa: number };
  cumpridos: boolean;
}

/** O que falta para a promoção deste herói. */
export function requisitosDaPromocao(s: GameState, id: HeroiId): Requisitos {
  const dele = LEMBRANCAS.filter((l) => l.heroi === id);
  const lembrancas = { tem: dele.filter((l) => s.lembrancas.includes(l.id)).length, precisa: LEMBRANCAS_PROMOCAO };
  const andar = { tem: Math.max(s.andarMax, s.estatisticas.andarMaxHistorico), precisa: ANDAR_PROMOCAO };
  const fragmentos = { tem: Math.floor(s.fragmentos), precisa: FRAGMENTOS_PROMOCAO };
  return { lembrancas, andar, fragmentos, cumpridos: [lembrancas, andar, fragmentos].every((r) => r.tem >= r.precisa) };
}

export function podePromover(s: GameState, id: HeroiId): boolean {
  return classeDe(s, id) === null && s.herois[id].nivel > 0 && requisitosDaPromocao(s, id).cumpridos;
}

export function promover(estado: GameState, classe: ClasseId): GameState {
  const { heroi } = CLASSE_POR_ID[classe];
  if (!podePromover(estado, heroi)) return estado;
  const s = clonarEstado(estado);
  s.fragmentos -= FRAGMENTOS_PROMOCAO;
  s.classes.caminho[heroi] = classe;
  return s;
}

/** Trocar de caminho é de graça, uma vez por subida. */
export function podeTrocarCaminho(s: GameState, id: HeroiId): boolean {
  return classeDe(s, id) !== null && !s.classes.trocou[id];
}

export function trocarCaminho(estado: GameState, classe: ClasseId): GameState {
  const { heroi } = CLASSE_POR_ID[classe];
  if (!podeTrocarCaminho(estado, heroi) || classeDe(estado, heroi) === classe) return estado;
  const s = clonarEstado(estado);
  s.classes.caminho[heroi] = classe;
  s.classes.trocou[heroi] = true;
  return s;
}
