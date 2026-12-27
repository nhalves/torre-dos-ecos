// Instrumentos: onde está cada um, como afinam e as perguntas que a luta faz sobre eles.
import { ANDARES_INSTRUMENTOS, INSTRUMENTO_MAX, ORGAO_MAX_NIVEL_S, ORGAO_MAX_S } from './config';
import { INSTRUMENTOS, type InstrumentoDef } from './data/instrumentos';
import type { EventoJogo, GameState, HeroiId } from './types';

/** Afinação do instrumento (0 = ainda não é dele). Na torre da semana o grupo é emprestado. */
export const instrumento = (s: GameState, id: HeroiId): number => s.instrumentos.niveis[id];

/** O instrumento que o chefe deste andar guarda, ou null. */
export function instrumentoDoAndar(andar: number): InstrumentoDef | null {
  return INSTRUMENTOS[ANDARES_INSTRUMENTOS.indexOf(andar)] ?? null;
}

/** Andar em que cada um aparece pela primeira vez. */
export const andarDoInstrumento = (id: HeroiId): number => ANDARES_INSTRUMENTOS[INSTRUMENTOS.findIndex((i) => i.heroi === id)];

/** O próximo guardião acima deste andar que ainda tem o que dar. */
export function proximoInstrumento(s: GameState): { andar: number; def: InstrumentoDef } | null {
  const i = ANDARES_INSTRUMENTOS.findIndex((a, n) => a >= s.andarMax && instrumento(s, INSTRUMENTOS[n].heroi) < INSTRUMENTO_MAX);
  return i < 0 ? null : { andar: ANDARES_INSTRUMENTOS[i], def: INSTRUMENTOS[i] };
}

/** O guardião caiu: o instrumento é do herói, ou afina um ponto. Cada andar vale uma vez por subida (rascunho mutável). */
export function ganharInstrumento(s: GameState, andar: number, eventos: EventoJogo[]): void {
  const def = instrumentoDoAndar(andar);
  if (!def || s.tentativa || andar < s.andarMax || instrumento(s, def.heroi) >= INSTRUMENTO_MAX) return;
  const nivel = ++s.instrumentos.niveis[def.heroi];
  eventos.push({ tipo: 'instrumento', id: def.heroi, nivel });
}

/** Quantos segundos o Órgão consegue guardar. */
export const limiteDoOrgao = (s: GameState): number => (instrumento(s, 'tome') > 0 ? ORGAO_MAX_S + ORGAO_MAX_NIVEL_S * instrumento(s, 'tome') : 0);
