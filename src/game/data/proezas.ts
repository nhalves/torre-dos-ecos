/** O que a luta conta para uma proeza. */
export type FatoProeza = 'anel' | 'mania' | 'sequencia' | 'corte' | 'habilidade' | 'golpe' | 'tempo';

export interface ProezaDef {
  andar: number;
  texto: string;
  conta: FatoProeza;
  alvo: number; // quantas vezes, ou segundos no relógio. `golpe` conta ao contrário: nenhum pode entrar
}

const proeza = (andar: number, conta: FatoProeza, alvo: number, texto: string): ProezaDef => ({ andar, conta, alvo, texto });

/** Mais ou menos uma a cada cinco andares: nos terminados em 0, contra o chefe; nos outros, no andar inteiro. */
export const PROEZAS: ProezaDef[] = [
  proeza(8, 'anel', 2, '2 acertos no anel'),
  proeza(10, 'golpe', 0, 'Vença sem levar golpe'),
  proeza(15, 'mania', 1, 'Vença um monstro com mania'),
  proeza(20, 'tempo', 6, 'Vença com 6 s de sobra'),
  proeza(25, 'sequencia', 8, 'Sequência de 8 no anel'),
  proeza(30, 'corte', 2, 'Interrompa 2 golpes'),
  proeza(35, 'corte', 1, 'Impeça uma cópia'),
  proeza(40, 'habilidade', 3, 'Use 3 habilidades'),
  proeza(45, 'anel', 12, '12 acertos no anel'),
  proeza(50, 'golpe', 0, 'Vença sem levar golpe'),
  proeza(55, 'habilidade', 3, 'Use 3 habilidades'),
  proeza(60, 'tempo', 10, 'Vença com 10 s de sobra'),
  proeza(65, 'sequencia', 12, 'Sequência de 12 no anel'),
  proeza(70, 'anel', 10, '10 acertos no anel'),
  proeza(75, 'habilidade', 4, 'Use 4 habilidades'),
  proeza(80, 'corte', 2, 'Interrompa 2 golpes'),
  proeza(85, 'anel', 15, '15 acertos no anel'),
  proeza(90, 'golpe', 0, 'Vença sem levar golpe'),
  proeza(95, 'sequencia', 16, 'Sequência de 16 no anel'),
  proeza(100, 'tempo', 12, 'Vença com 12 s de sobra'),
];

export const PROEZA_POR_ANDAR = new Map(PROEZAS.map((p) => [p.andar, p]));
