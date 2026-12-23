import type { GolpeId } from '../types';

export interface ChefeDef {
  arte: string;
  nome: string;
  golpe: GolpeId;
  golpeNome: string;
}

export interface Tema {
  ate: number; // último andar da faixa
  nome: string;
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
    arte: ['eco1-0', 'eco1-1'],
    nomes: ['Esqueleto Guarda', 'Fantasma Choroso', 'Servo Morto-Vivo', 'Ossada Andante', 'Tecelã Sombria'],
    chefes: [
      { arte: 'eco1-chefe', nome: 'Conde Esquecido', golpe: 'escudo', golpeNome: 'Manto do baile' },
      { arte: 'eco1-chefe', nome: 'Senhor dos Ossos', golpe: 'cura', golpeNome: 'Remontar os ossos' },
    ],
  },
  {
    ate: 50,
    nome: 'Biblioteca Viva',
    arte: ['eco2-0', 'eco2-1'],
    nomes: ['Livro Mordedor', 'Coruja Arcana', 'Traça Devoradora', 'Pena Enfeitiçada', 'Pergaminho Vivo'],
    chefes: [
      { arte: 'eco2-chefe', nome: 'Arquivista Louco', golpe: 'silencio', golpeNome: 'Pedir silêncio' },
      { arte: 'eco2-chefe', nome: 'Dragão de Papel', golpe: 'escudo', golpeNome: 'Dobrar as asas' },
    ],
  },
  {
    ate: 100,
    nome: 'Forja Rubra',
    arte: ['eco3-0', 'eco3-1'],
    nomes: ['Elemental de Brasa', 'Salamandra', 'Demônio Ferreiro', 'Golem de Magma', 'Pedra Ardente'],
    chefes: [
      { arte: 'eco3-chefe', nome: 'Mestre da Forja', golpe: 'cura', golpeNome: 'Temperar o aço' },
      { arte: 'eco3-chefe', nome: 'Wyrm Rubro', golpe: 'engolir', golpeNome: 'Queimar o relógio' },
    ],
  },
  {
    ate: Infinity,
    nome: 'Céu Partido',
    arte: ['eco4-0', 'eco4-1'],
    nomes: ['Faísca Errante', 'Vórtice', 'Grifo Celeste', 'Olho do Vazio', 'Tempestade Viva'],
    chefes: [
      { arte: 'eco4-chefe', nome: 'Anjo Caído', golpe: 'silencio', golpeNome: 'Calar o coro' },
      { arte: 'eco4-chefe', nome: 'Eco do Vazio', golpe: 'engolir', golpeNome: 'Apagar o instante' },
    ],
  },
];

export const SUFIXOS_TARDIOS = ['Antigo', 'Ancestral', 'Primordial', 'Eterno', 'Infinito'];

export const EFEITO_GOLPE: Record<GolpeId, string> = {
  engolir: 'Tira 3 s do seu relógio',
  escudo: 'Corta seu dano pela metade por 4 s',
  cura: 'Recupera parte da vida dele',
  silencio: 'Atrasa todas as habilidades em 8 s',
};
