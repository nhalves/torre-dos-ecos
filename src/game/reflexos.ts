// Os reflexos dos heróis e o minuto de silêncio: onde estão, quando vêm junto e o que abre o segundo final.
import { IDS_HEROIS } from './data/herois';
import { REFLEXOS, type ReflexoDef } from './data/reflexos';
import { finalVisto } from './desafios';
import type { EventoJogo, GameState, HeroiId } from './types';

/** O reflexo que guarda este andar, ou null. */
export const reflexoDoAndar = (andar: number): ReflexoDef | null => REFLEXOS.find((r) => r.andar === andar) ?? null;

/** Os reflexos só saem do espelho depois do final da Regente: eles falam das vozes que ela devolveu. */
export const reflexosSoltos = (s: GameState): boolean => finalVisto(s) && !s.tentativa;

/** Este reflexo já anda com o grupo. */
export const temReflexo = (s: GameState, id: HeroiId): boolean => s.reflexos.includes(id);

/** O primeiro que ainda falta encontrar, ou null enquanto eles não aparecem. */
export const proximoReflexo = (s: GameState): ReflexoDef | null => (!reflexosSoltos(s) ? undefined : REFLEXOS.find((r) => !temReflexo(s, r.heroi))) ?? null;

/** O chefe deste andar é um reflexo que ainda não anda com o grupo. */
export function encontraReflexo(s: GameState): boolean {
  const def = reflexoDoAndar(s.andarAtual);
  return def !== null && reflexosSoltos(s) && !temReflexo(s, def.heroi);
}

/** O chefe caiu: o reflexo dele passa a acompanhar o herói, para sempre (rascunho mutável). */
export function ganharReflexo(s: GameState, andar: number, eventos: EventoJogo[]): void {
  const def = reflexoDoAndar(andar);
  if (!def || !reflexosSoltos(s) || temReflexo(s, def.heroi)) return;
  s.reflexos.push(def.heroi);
  eventos.push({ tipo: 'reflexo', id: def.heroi });
}

export const minutoGuardado = (s: GameState): boolean => s.cenas.includes('minuto');

/** O Silêncio já espera no alto da escada, e o grupo está completo dos dois lados. */
export function minutoLiberado(s: GameState): boolean {
  return !s.tentativa && !minutoGuardado(s) && finalVisto(s) && s.cenas.includes('combinado') && IDS_HEROIS.every((id) => temReflexo(s, id));
}

/** O minuto inteiro passou sem ninguém ir embora. */
export function guardarMinuto(estado: GameState): GameState {
  return minutoLiberado(estado) ? { ...estado, cenas: [...estado.cenas, 'minuto'] } : estado;
}
