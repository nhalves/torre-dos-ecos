import { OURO_MAXIMO } from './config';
import type { GameState } from './types';

/** Soma ouro no rascunho e atualiza as estatísticas. */
export function ganharOuro(s: GameState, valor: number): void {
  if (!Number.isFinite(valor) || valor <= 0) return;
  // acima disto o número deixaria de existir e o save perderia o ouro
  s.ouro = Math.min(OURO_MAXIMO, s.ouro + valor);
  s.estatisticas.ouroTotal = Math.min(OURO_MAXIMO, s.estatisticas.ouroTotal + valor);
  s.estatisticas.ouroNaRun = Math.min(OURO_MAXIMO, s.estatisticas.ouroNaRun + valor);
}
