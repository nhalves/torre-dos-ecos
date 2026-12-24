// O que cada construção faz pelo grupo, além de render ouro. Sobe de nível nos marcos de quantidade.
import { BONUS_BAGAGEM, BONUS_PASSO_LEVE, BONUS_VILA, MARCOS_VILA } from './config';
import type { ConstrucaoId, GameState } from './types';

export function nivelVila(quantidade: number): number {
  return MARCOS_VILA.filter((m) => quantidade >= m).length;
}

/** Bônus da construção (0,2 = 20%), dado o nível dela. */
export function bonusVila(s: GameState, id: ConstrucaoId): number {
  return BONUS_VILA[id] * nivelVila(s.construcoes[id]);
}

const UTILIDADE: Record<ConstrucaoId, (pct: string) => string> = {
  fogueira: (p) => `+${p} de ouro enquanto você está fora`,
  horta: (p) => `Viagens ${p} mais rápidas`,
  mina: (p) => `+${p} de fragmentos`,
  ferraria: (p) => `Equipamentos ${p} mais fortes`,
  mercado: (p) => `+${p} de ouro por monstro`,
  biblioteca: (p) => `Habilidades voltam ${p} mais rápido`,
};

export function textoUtilidade(id: ConstrucaoId, nivel: number): string {
  return UTILIDADE[id](`${Math.round(BONUS_VILA[id] * nivel * 100)}%`);
}

/** Ganho de fragmentos: Mina e Bagagem. */
export function multFragmentos(s: GameState): number {
  return (1 + bonusVila(s, 'mina')) * (1 + BONUS_BAGAGEM * s.arvoreEcos.bagagem);
}

/** Quantas vezes mais rápido passa o tempo de quem viaja: Horta e Passo leve. */
export function velocidadeViagem(s: GameState): number {
  return (1 + bonusVila(s, 'horta')) * (1 + BONUS_PASSO_LEVE * s.arvoreEcos.passoLeve);
}
