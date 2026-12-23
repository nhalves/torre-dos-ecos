import type { GolpeId } from '../types';

export interface ChefeDef {
  arte: string;
  nome: string;
  golpe: GolpeId;
  golpeNome: string;
  golpes?: { golpe: GolpeId; golpeNome: string }[]; // se houver, usa um de cada vez
}

/** Regra própria da região (a lógica está em regras.ts). */
export type RegraId = 'sumir' | 'copiar' | 'calor' | 'melodia';

export interface RegraDef {
  id: RegraId;
  nome: string;
  texto: string;
}

export interface Tema {
  ate: number; // último andar da faixa
  nome: string;
  regra?: RegraDef;
  arte: string[]; // figuras dos monstros, na ordem de `nomes` (repete se houver menos)
  nomes: string[];
  chefes: ChefeDef[];
}

export const TEMAS: Tema[] = [
  {
    ate: 10,
    nome: 'Porão Úmido',
    arte: ['monstro-rato', 'monstro-aranha', 'monstro-morcego', 'monstro-lesma', 'monstro-barata'],
    nomes: ['Rato do Porão', 'Aranha Gosmenta', 'Morcego Faminto', 'Lesma Gigante', 'Barata Blindada'],
    chefes: [{ arte: 'monstro-sapo', nome: 'Rei Sapo', golpe: 'engolir', golpeNome: 'Engolir o tempo' }],
  },
  {
    ate: 25,
    nome: 'Salões Esquecidos',
    regra: { id: 'sumir', nome: 'Somem e voltam', texto: 'O inimigo some por um instante. Espere: na volta ele recebe o dobro de dano.' },
    arte: ['monstro-esqueleto', 'monstro-fantasma', 'monstro-servo', 'monstro-ossada', 'monstro-tecela'],
    nomes: ['Esqueleto Guarda', 'Fantasma Choroso', 'Servo Morto-Vivo', 'Ossada Andante', 'Tecelã Sombria'],
    chefes: [
      { arte: 'chefe-conde', nome: 'Conde Esquecido', golpe: 'escudo', golpeNome: 'Manto do baile' },
      { arte: 'chefe-ossos', nome: 'Senhor dos Ossos', golpe: 'cura', golpeNome: 'Remontar os ossos' },
    ],
  },
  {
    ate: 50,
    nome: 'Biblioteca Viva',
    regra: { id: 'copiar', nome: 'Copiam você', texto: 'O inimigo copia a última habilidade usada. Acerte o anel ou use outra para impedir.' },
    arte: ['monstro-livro', 'monstro-coruja', 'monstro-traca', 'monstro-pena', 'monstro-pergaminho'],
    nomes: ['Livro Mordedor', 'Coruja Arcana', 'Traça Devoradora', 'Pena Enfeitiçada', 'Pergaminho Vivo'],
    chefes: [
      { arte: 'chefe-arquivista', nome: 'Arquivista Louco', golpe: 'silencio', golpeNome: 'Pedir silêncio' },
      { arte: 'chefe-dragao', nome: 'Dragão de Papel', golpe: 'escudo', golpeNome: 'Dobrar as asas' },
    ],
  },
  {
    ate: 100,
    nome: 'Forja Rubra',
    regra: { id: 'calor', nome: 'O calor sobe', texto: 'Quanto mais a luta demora, menos dano o grupo faz. Acertar o anel e usar habilidades esfria.' },
    arte: ['monstro-brasa', 'monstro-salamandra', 'monstro-ferreiro', 'monstro-golem', 'monstro-pedra'],
    nomes: ['Elemental de Brasa', 'Salamandra', 'Demônio Ferreiro', 'Golem de Magma', 'Pedra Ardente'],
    chefes: [
      { arte: 'chefe-mestre', nome: 'Mestre da Forja', golpe: 'cura', golpeNome: 'Temperar o aço' },
      { arte: 'chefe-wyrm', nome: 'Wyrm Rubro', golpe: 'engolir', golpeNome: 'Queimar o relógio' },
    ],
  },
  {
    ate: Infinity,
    nome: 'Céu Partido',
    regra: { id: 'melodia', nome: 'Sinos soltos', texto: 'Toque os três sinos na ordem mostrada. A melodia completa vira um golpe forte.' },
    arte: ['monstro-faisca', 'monstro-vortice', 'monstro-grifo', 'monstro-olho', 'monstro-tempestade'],
    nomes: ['Faísca Errante', 'Vórtice', 'Grifo Celeste', 'Olho do Vazio', 'Tempestade Viva'],
    chefes: [
      { arte: 'chefe-anjo', nome: 'Anjo Caído', golpe: 'silencio', golpeNome: 'Calar o coro' },
      { arte: 'chefe-vazio', nome: 'Eco do Vazio', golpe: 'engolir', golpeNome: 'Apagar o instante' },
    ],
  },
];

/** Chefe do andar 150 e de cada 50 depois dele. Conhece os golpes de todos os outros. */
export const REGENTE: ChefeDef = {
  arte: 'chefe-regente',
  nome: 'A Regente',
  golpe: 'silencio',
  golpeNome: 'Pausa geral',
  golpes: [
    { golpe: 'silencio', golpeNome: 'Pausa geral' },
    { golpe: 'escudo', golpeNome: 'Véu da primeira subida' },
    { golpe: 'engolir', golpeNome: 'Acelerar o final' },
    { golpe: 'cura', golpeNome: 'Do começo, por favor' },
  ],
};

export const SUFIXOS_TARDIOS = ['Antigo', 'Ancestral', 'Primordial', 'Eterno', 'Infinito'];

export const EFEITO_GOLPE: Record<GolpeId, string> = {
  engolir: 'Tira 3 s do seu relógio',
  escudo: 'Corta seu dano pela metade por 4 s',
  cura: 'Recupera parte da vida dele',
  silencio: 'Atrasa todas as habilidades em 8 s',
};
