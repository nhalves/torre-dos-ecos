export interface Tema {
  ate: number; // último andar da faixa
  nome: string;
  arte: string[]; // figuras dos monstros, na ordem de `nomes` (repete se houver menos)
  nomes: string[];
  chefes: { arte: string; nome: string }[];
}

export const TEMAS: Tema[] = [
  {
    ate: 10,
    nome: 'Porão Úmido',
    arte: ['monstro-rato', 'monstro-aranha', 'monstro-morcego', 'monstro-lesma', 'monstro-barata'],
    nomes: ['Rato do Porão', 'Aranha Gosmenta', 'Morcego Faminto', 'Lesma Gigante', 'Barata Blindada'],
    chefes: [{ arte: 'monstro-sapo', nome: 'Rei Sapo' }],
  },
  {
    ate: 25,
    nome: 'Salões Esquecidos',
    arte: ['eco1-0', 'eco1-1'],
    nomes: ['Esqueleto Guarda', 'Fantasma Choroso', 'Servo Morto-Vivo', 'Ossada Andante', 'Tecelã Sombria'],
    chefes: [{ arte: 'eco1-chefe', nome: 'Conde Esquecido' }, { arte: 'eco1-chefe', nome: 'Senhor dos Ossos' }],
  },
  {
    ate: 50,
    nome: 'Biblioteca Viva',
    arte: ['eco2-0', 'eco2-1'],
    nomes: ['Livro Mordedor', 'Coruja Arcana', 'Traça Devoradora', 'Pena Enfeitiçada', 'Pergaminho Vivo'],
    chefes: [{ arte: 'eco2-chefe', nome: 'Arquivista Louco' }, { arte: 'eco2-chefe', nome: 'Dragão de Papel' }],
  },
  {
    ate: 100,
    nome: 'Forja Rubra',
    arte: ['eco3-0', 'eco3-1'],
    nomes: ['Elemental de Brasa', 'Salamandra', 'Demônio Ferreiro', 'Golem de Magma', 'Pedra Ardente'],
    chefes: [{ arte: 'eco3-chefe', nome: 'Mestre da Forja' }, { arte: 'eco3-chefe', nome: 'Wyrm Rubro' }],
  },
  {
    ate: Infinity,
    nome: 'Céu Partido',
    arte: ['eco4-0', 'eco4-1'],
    nomes: ['Faísca Errante', 'Vórtice', 'Grifo Celeste', 'Olho do Vazio', 'Tempestade Viva'],
    chefes: [{ arte: 'eco4-chefe', nome: 'Anjo Caído' }, { arte: 'eco4-chefe', nome: 'Eco do Vazio' }],
  },
];

export const SUFIXOS_TARDIOS = ['Antigo', 'Ancestral', 'Primordial', 'Eterno', 'Infinito'];
