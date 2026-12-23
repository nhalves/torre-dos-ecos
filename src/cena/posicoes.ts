import type { HeroiId } from '../game/types';

/** Medidas da arte, nas mesmas unidades de scripts/gerar-arte.cjs. */
export interface Palco {
  largura: number;
  altura: number;
  visivel: number; // o que sobra abaixo disso é chão vazio e pode sair da tela
  sufixo: 'r' | 'l'; // retrato ou paisagem
  chao: number; // altura em que os heróis pisam
  baseMonstro: number;
  baseChefe: number;
  escalaMonstro: number;
  tamHeroi: number;
  herois: Record<HeroiId, number>; // posição x
}

export const RETRATO: Palco = {
  largura: 780,
  altura: 1240,
  visivel: 1240,
  sufixo: 'r',
  chao: 1186,
  baseMonstro: 965,
  baseChefe: 965,
  escalaMonstro: 0.86,
  tamHeroi: 178,
  herois: { icaro: 82, tome: 204, bruna: 326, ravi: 454, lucia: 574, kira: 694 },
};

export const PAISAGEM: Palco = {
  largura: 1600,
  altura: 1000,
  visivel: 880,
  sufixo: 'l',
  chao: 816,
  baseMonstro: 655,
  baseChefe: 655,
  escalaMonstro: 0.78,
  tamHeroi: 158,
  herois: { icaro: 520, tome: 632, bruna: 744, ravi: 860, lucia: 970, kira: 1080 },
};

export const LARGURA_FIGURA = 720;
export const ALTURA_FIGURA = 620;
export const BASE_FIGURA = 550; // onde fica o chão dentro da figura do monstro
