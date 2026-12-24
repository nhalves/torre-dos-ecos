import { COMPASSO_TEMPO_MINIMO_S, JANELA_CEDO_S, JANELA_PERFEITO_S } from './config';
import { dpsDoEco } from './ecoAnterior';
import { calcularDPS } from './herois';
import { naEncruzilhada } from './portas';
import type { GameState, Ritmo } from './types';

/** O anel só aparece quando a luta dura o bastante para dar tempo de acompanhar. */
export function compassoAtivo(s: GameState): boolean {
  if (naEncruzilhada(s)) return false;
  if (s.combate.chefeTempoRestante !== null) return true;
  const dps = calcularDPS(s) + dpsDoEco(s);
  return dps <= 0 || s.combate.hpMax / dps >= COMPASSO_TEMPO_MINIMO_S;
}

/**
 * Julga um toque pelo momento em que caiu.
 * `desvio` = segundos até o fechamento mais próximo do anel (negativo = ainda vai fechar).
 */
export function julgarToque(desvio: number, janela = JANELA_PERFEITO_S): Ritmo {
  if (!Number.isFinite(desvio)) return 'normal';
  if (Math.abs(desvio) <= janela) return 'perfeito';
  if (desvio < 0 && desvio >= -JANELA_CEDO_S) return 'cedo';
  return 'normal';
}
