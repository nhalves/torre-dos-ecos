import type { EventoJogo, HeroiId, Ritmo } from '../game/types';

/** Acontecimentos que a cena e o som acompanham (além dos eventos da lógica do jogo). */
export type EventoCena =
  | EventoJogo
  | { tipo: 'toque'; critico: boolean; ritmo: Ritmo; sequencia: number }
  | { tipo: 'chefeEntrou' }
  | { tipo: 'compra' }
  | { tipo: 'promoveu'; id: HeroiId }
  | { tipo: 'sino' }
  | { tipo: 'badaladaDaFesta'; n: number }
  | { tipo: 'palma'; como: 'perfeita' | 'boa' | 'fora' }
  | { tipo: 'rua'; como: 'comeca' | 'venceu' | 'perdeu' | 'noite' };

const ouvintes = new Set<(e: EventoCena) => void>();

export function emitir(e: EventoCena): void {
  for (const o of ouvintes) o(e);
}

export function ouvir(fn: (e: EventoCena) => void): () => void {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
}
