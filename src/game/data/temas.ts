export interface Tema {
  ate: number; // último andar da faixa
  nome: string;
  monstros: string[];
  nomes: string[];
  chefes: { emoji: string; nome: string }[];
}

export const TEMAS: Tema[] = [
  {
    ate: 10,
    nome: 'Porão Úmido',
    monstros: ['🐀', '🕷️', '🦇', '🐌', '🪳'],
    nomes: ['Rato do Porão', 'Aranha Gosmenta', 'Morcego Faminto', 'Lesma Gigante', 'Barata Blindada'],
    chefes: [{ emoji: '🐸', nome: 'Rei Sapo' }],
  },
  {
    ate: 25,
    nome: 'Salões Esquecidos',
    monstros: ['💀', '👻', '🧟', '🦴', '🕸️'],
    nomes: ['Esqueleto Guarda', 'Fantasma Choroso', 'Servo Morto-Vivo', 'Ossada Andante', 'Tecelã Sombria'],
    chefes: [{ emoji: '🧛', nome: 'Conde Esquecido' }, { emoji: '☠️', nome: 'Senhor dos Ossos' }],
  },
  {
    ate: 50,
    nome: 'Biblioteca Viva',
    monstros: ['📕', '🦉', '🐛', '🪶', '📜'],
    nomes: ['Livro Mordedor', 'Coruja Arcana', 'Traça Devoradora', 'Pena Enfeitiçada', 'Pergaminho Vivo'],
    chefes: [{ emoji: '🧙', nome: 'Arquivista Louco' }, { emoji: '🐲', nome: 'Dragão de Papel' }],
  },
  {
    ate: 100,
    nome: 'Forja Rubra',
    monstros: ['🔥', '🦎', '👹', '🌋', '🪨'],
    nomes: ['Elemental de Brasa', 'Salamandra', 'Demônio Ferreiro', 'Golem de Magma', 'Pedra Ardente'],
    chefes: [{ emoji: '😈', nome: 'Mestre da Forja' }, { emoji: '🐉', nome: 'Wyrm Rubro' }],
  },
  {
    ate: Infinity,
    nome: 'Céu Partido',
    monstros: ['⚡', '🌪️', '🦅', '👁️', '🌩️'],
    nomes: ['Faísca Errante', 'Vórtice', 'Grifo Celeste', 'Olho do Vazio', 'Tempestade Viva'],
    chefes: [{ emoji: '👼', nome: 'Anjo Caído' }, { emoji: '🌌', nome: 'Eco do Vazio' }],
  },
];

export const SUFIXOS_TARDIOS = ['Antigo', 'Ancestral', 'Primordial', 'Eterno', 'Infinito'];
