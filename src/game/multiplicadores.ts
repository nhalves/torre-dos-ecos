import { BONUS_GANANCIA, BONUS_POR_ECO, ECOS_INTEIROS, MEMORIA_BONUS_OURO, MULT_ECOS_MAX, PREMIO_LONGE } from './config';
import { regiaoCompleta } from './memorias';
import { ecosAcumulados } from './partitura';
import type { GameState } from './types';

/** Cada Eco já ganho, gasto ou não, multiplica dano e ouro por 1,05. Depois de 100, o efeito cresce com a raiz da quantidade. */
export function multEcos(s: GameState): number {
  if (s.desafio === 'primeira') return 1;
  const ecos = ecosAcumulados(s);
  const efetivos = ecos <= ECOS_INTEIROS ? ecos : Math.sqrt(ecos * ECOS_INTEIROS);
  return Math.min(MULT_ECOS_MAX, (1 + BONUS_POR_ECO) ** efetivos);
}

/** Multiplicador global de ouro (vale para acampamento e monstros). */
export function multOuroGlobal(s: GameState): number {
  return multEcos(s) * (1 + BONUS_GANANCIA * s.arvoreEcos.ganancia) * (regiaoCompleta(s, 3) ? 1 + MEMORIA_BONUS_OURO : 1) * (1 + PREMIO_LONGE * s.desafiosFeitos.longe);
}
