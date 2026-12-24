// As três câmaras da torre: quem guarda cada porta e o que ele faz.
import type { Slot } from '../types';

export interface CamaraDef {
  porta: Slot;
  nome: string;
  premio: string; // a peça, no singular
  guardiao: string;
  arte: string;
  /** Uma frase para a porta e para a luta. */
  regra: string;
  /** O que tentar depois de perder. */
  conselho: string;
  regiao: number; // de onde vêm a música e a poeira
  vida: number; // ajuste da vida: quem se protege tem menos
}

export const CAMARAS: CamaraDef[] = [
  {
    porta: 'arma',
    nome: 'Câmara das armas',
    premio: 'arma',
    guardiao: 'O Amolador',
    arte: 'guardiao-arma',
    regra: 'Bate em sequência, sem descanso no meio.',
    conselho: 'Ele nunca finge: se a marca é cheia, o golpe vem no anel.',
    regiao: 3,
    vida: 1,
  },
  {
    porta: 'armadura',
    nome: 'Câmara das armaduras',
    premio: 'armadura',
    guardiao: 'A Couraça Oca',
    arte: 'guardiao-armadura',
    regra: 'Recebe metade do dano até você defender uma sequência inteira.',
    conselho: 'Guarde as habilidades de dano para quando a couraça abrir.',
    regiao: 1,
    vida: 0.75,
  },
  {
    porta: 'amuleto',
    nome: 'Câmara dos amuletos',
    premio: 'amuleto',
    guardiao: 'O Penhorista',
    arte: 'guardiao-amuleto',
    regra: 'Mistura golpes falsos. Na marca riscada, não toque.',
    conselho: 'Olhe a sequência antes de ela começar e decore onde está a marca riscada.',
    regiao: 4,
    vida: 1,
  },
];

export const CAMARA_POR_PORTA = Object.fromEntries(CAMARAS.map((c) => [c.porta, c])) as Record<Slot, CamaraDef>;
