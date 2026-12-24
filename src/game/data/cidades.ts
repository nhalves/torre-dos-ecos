// As cidades da estrada: o que cada uma faz com a música, as cinco ruas de cada noite e o costume que o grupo traz para casa.
import { CONTRAMAO_COMECO, CONTRAMAO_FIM, FALATORIO_PAUSA, PAUSA_DOBRA, PAUSA_MARCHA, PREMIO_CONTRAMAO_ANDARES, PREMIO_FALATORIO_MONSTROS, VIDRACA_GRAVES } from '../config';
import type { Casa, CidadeId, HeroiId } from '../types';
import { FRASE_POR_ID } from './frases';

export interface Rua {
  nome: string;
  /** De quem são as frases que esta rua mais aplaude. Na praça, de ninguém. */
  gosta: HeroiId | null;
}

export interface CidadeDef {
  id: CidadeId;
  nome: string;
  /** Uma linha, para o mapa. */
  jeito: string;
  /** A regra, em palavras de quem joga. */
  regra: string;
  dica: string;
  /** A carta que chega quando a parada abre. */
  carta: string;
  ruas: Rua[];
  /** Força média por compasso de uma música muito boa para esta cidade, sem ajuda de ninguém. */
  medida: number;
  /** Como a cidade ouve a música que a pessoa escreveu. */
  ler: <T>(p: readonly T[]) => T[];
  /** Vezes a força da frase do compasso `i` da música já lida. */
  ouvir: (p: readonly Casa[], i: number, depoisDePausa: boolean) => number;
  costume: { nome: string; texto: string };
}

const GRAVES: readonly HeroiId[] = ['tome', 'bruna', 'icaro'];
export const ehGrave = (h: HeroiId): boolean => GRAVES.includes(h);
const igual = <T>(p: readonly T[]): T[] => [...p];

export const CIDADES: CidadeDef[] = [
  {
    id: 'falatorio',
    nome: 'Falatório',
    jeito: 'Ninguém fica quieto.',
    regra: 'A pausa não dobra nada. A frase que vem depois dela perde metade da força, porque alguém já está falando por cima.',
    dica: 'Toque sem parar. Vale mais encher os oito compassos.',
    carta: 'Aprendemos a música de vocês e brigamos por causa dela. Metade da cidade diz que termina para cima. A outra metade não esperou a primeira acabar de falar. Venham mostrar o fim.',
    ruas: [
      { nome: 'Rua dos Palpites', gosta: 'ravi' },
      { nome: 'Beco do Não Foi Assim', gosta: 'bruna' },
      { nome: 'Feira das Seis Vozes', gosta: 'icaro' },
      { nome: 'Escadaria do Cochicho', gosta: 'lucia' },
      { nome: 'Praça da Última Palavra', gosta: null },
    ],
    medida: 16,
    ler: igual,
    ouvir: (p, i, depoisDePausa) => (depoisDePausa ? FALATORIO_PAUSA / (p[i] === 'marcha' ? PAUSA_MARCHA : PAUSA_DOBRA) : 1),
    costume: { nome: 'Emendar a conversa', texto: `Na torre, cada andar passa a ter ${PREMIO_FALATORIO_MONSTROS} monstros em vez de 10.` },
  },
  {
    id: 'vidraca',
    nome: 'Vidraça',
    jeito: 'Tudo é de vidro.',
    regra: `As frases de Tomé, Bruna e Ícaro soam com ${VIDRACA_GRAVES * 100}% da força. Eles tocam baixinho, para não trincar nada.`,
    dica: 'Leve quem toca agudo: Ravi, Kira e Lúcia.',
    carta: 'A música chegou pela janela e a janela aguentou. Ficamos comovidos. Pedimos que o tambor venha embrulhado em pano e que o moço do trompete avise antes de respirar fundo.',
    ruas: [
      { nome: 'Rua das Cristaleiras', gosta: 'lucia' },
      { nome: 'Travessa do Lustre', gosta: 'kira' },
      { nome: 'Ponte Transparente', gosta: 'ravi' },
      { nome: 'Ladeira do Cuidado', gosta: 'tome' },
      { nome: 'Praça do Vitral', gosta: null },
    ],
    medida: 15.5,
    ler: igual,
    ouvir: (p, i) => (p[i] !== '' && ehGrave(FRASE_POR_ID[p[i]].heroi) ? VIDRACA_GRAVES : 1),
    costume: { nome: 'Ouvido de vidro', texto: 'Na torre, interromper um golpe de chefe faz a música pular para o compasso mais forte da pauta.' },
  },
  {
    id: 'contramao',
    nome: 'Contramão',
    jeito: 'Tudo anda ao contrário.',
    regra: `A cidade lê a pauta do fim para o começo. A primeira metade da volta soa com ${CONTRAMAO_COMECO * 100}% da força, e a segunda, com ${CONTRAMAO_FIM * 100}%.`,
    dica: 'O que você escrever nos quatro primeiros compassos é o que eles vão ouvir no fim, e mais alto.',
    carta: 'Adeus. Foi um prazer receber vocês. A noite foi linda e choramos no começo, que era a despedida. Agora só falta vocês chegarem. Com carinho, Prezados músicos.',
    ruas: [
      { nome: 'Rua da Saída', gosta: 'kira' },
      { nome: 'Ladeira que Desce Subindo', gosta: 'tome' },
      { nome: 'Largo do Depois', gosta: 'bruna' },
      { nome: 'Beco do Ontem', gosta: 'ravi' },
      { nome: 'Praça do Começo', gosta: null },
    ],
    medida: 22.5,
    ler: (p) => [...p].reverse(),
    ouvir: (p, i) => (i < p.length / 2 ? CONTRAMAO_COMECO : CONTRAMAO_FIM),
    costume: { nome: 'Chegar pela saída', texto: `Na torre, a entrada direta começa ${PREMIO_CONTRAMAO_ANDARES} andares mais perto do recorde.` },
  },
];

export const CIDADE_POR_ID = Object.fromEntries(CIDADES.map((c) => [c.id, c])) as Record<CidadeId, CidadeDef>;

/** As paradas que ainda não mandaram carta. */
export const CIDADES_DEPOIS = ['Três Passos', 'Vira-Folha', 'Outra Margem'];

export const NOITES = [
  { nome: 'Chegada', texto: 'Poucas janelas abertas. Dá para conhecer a cidade.' },
  { nome: 'Casa cheia', texto: 'A cidade toda veio. Pede uma música escrita para ela.' },
  { nome: 'Última noite', texto: 'Ninguém quer que acabe. Só uma música quase perfeita segura a praça.' },
];
