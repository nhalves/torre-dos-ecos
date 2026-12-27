// O que cada construção da Vila faz pelo grupo.
import { BONUS_BAGAGEM, BONUS_PASSO_LEVE, BONUS_VILA } from './config';
import type { ConstrucaoId, GameState } from './types';

/** Bônus da construção (0,2 = 20%), pelo nível dela. A Fogueira rende ouro, e a conta dela fica em `calcularOuroPorSegundo`. */
export function bonusVila(s: GameState, id: Exclude<ConstrucaoId, 'fogueira'>): number {
  return BONUS_VILA[id] * s.construcoes[id];
}

const UTILIDADE: Record<Exclude<ConstrucaoId, 'fogueira'>, (pct: string) => string> = {
  horta: (p) => `+${p} de dano`,
  mina: (p) => `+${p} de fragmentos`,
  ferraria: (p) => `Equipamentos ${p} mais fortes`,
  mercado: (p) => `+${p} de ouro por monstro`,
  biblioteca: (p) => `Habilidades voltam ${p} mais rápido`,
};

/** O efeito com `nivel` níveis. Com 1, é o que cada nível soma. */
export function textoUtilidade(id: ConstrucaoId, nivel: number): string {
  return id === 'fogueira' ? 'Rende ouro sozinha, até com o jogo fechado' : UTILIDADE[id](`${Math.round(BONUS_VILA[id] * nivel * 100)}%`);
}

/** Dano do grupo inteiro: Horta. */
export const multHorta = (s: GameState): number => 1 + bonusVila(s, 'horta');

/** Ganho de fragmentos: Mina e Bagagem. */
export function multFragmentos(s: GameState): number {
  return (1 + bonusVila(s, 'mina')) * (1 + BONUS_BAGAGEM * s.arvoreEcos.bagagem);
}

/** Quantas vezes mais rápido passa o tempo de quem viaja: Passo leve. */
export function velocidadeViagem(s: GameState): number {
  return 1 + BONUS_PASSO_LEVE * s.arvoreEcos.passoLeve;
}
