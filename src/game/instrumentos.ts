// Instrumentos: onde está cada um, como afinam e as perguntas que a luta faz sobre eles.
import { ANDAR_INSTRUMENTOS, INSTRUMENTO_MAX, INTERVALO_REGENTE, ORGAO_MAX_NIVEL_S, ORGAO_MAX_S } from './config';
import { INSTRUMENTOS, type InstrumentoDef } from './data/instrumentos';
import type { EventoJogo, GameState, HeroiId } from './types';

/** Afinação do instrumento (0 = ainda não é dele). Na torre da semana o grupo é emprestado. */
export const instrumento = (s: GameState, id: HeroiId): number => s.instrumentos.niveis[id];

/** O instrumento que o chefe deste andar guarda, ou null. */
export function instrumentoDoAndar(andar: number): InstrumentoDef | null {
  if (andar < ANDAR_INSTRUMENTOS || andar % INTERVALO_REGENTE !== 0) return null;
  return INSTRUMENTOS[((andar - ANDAR_INSTRUMENTOS) / INTERVALO_REGENTE) % INSTRUMENTOS.length];
}

/** Andar em que cada um aparece pela primeira vez. */
export const andarDoInstrumento = (id: HeroiId): number => ANDAR_INSTRUMENTOS + INTERVALO_REGENTE * INSTRUMENTOS.findIndex((i) => i.heroi === id);

/** O próximo guardião acima deste andar que ainda tem o que dar. */
export function proximoInstrumento(s: GameState): { andar: number; def: InstrumentoDef } | null {
  for (let i = 0; i < INSTRUMENTOS.length; i++) {
    const andar = Math.max(ANDAR_INSTRUMENTOS, Math.ceil(s.andarMax / INTERVALO_REGENTE) * INTERVALO_REGENTE) + i * INTERVALO_REGENTE;
    const def = instrumentoDoAndar(andar);
    if (def && instrumento(s, def.heroi) < INSTRUMENTO_MAX) return { andar, def };
  }
  return null;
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
