import type { GameState } from './types';

/** Soma ouro no rascunho e atualiza as estatísticas. */
export function ganharOuro(s: GameState, valor: number): void {
  if (!Number.isFinite(valor) || valor <= 0) return;
  s.ouro += valor;
  s.estatisticas.ouroTotal += valor;
  s.estatisticas.ouroNaRun += valor;
}
