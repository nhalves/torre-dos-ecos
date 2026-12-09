import type { NoEcoId } from '../types';

export interface NoEcoDef {
  id: NoEcoId;
  nome: string;
  emoji: string;
  descricao: string;
  max: number | null; // null = sem limite
}

export const NOS_ECO: NoEcoDef[] = [
  { id: 'ganancia', nome: 'Ganância', emoji: '💰', descricao: '+25% de ouro por nível', max: null },
  { id: 'furia', nome: 'Fúria', emoji: '🔥', descricao: '+25% de dano por nível', max: null },
  { id: 'paciencia', nome: 'Paciência', emoji: '⏳', descricao: '+2 h de limite offline por nível', max: 4 },
  { id: 'heranca', nome: 'Herança', emoji: '👑', descricao: 'Começa cada run com 1.000 × 10^nível de ouro', max: null },
  { id: 'salto', nome: 'Salto', emoji: '🪽', descricao: 'Começa cada run no andar 5 × nível', max: 10 },
  { id: 'sorte', nome: 'Sorte', emoji: '🍀', descricao: '+1% de chance de drop por nível', max: 5 },
];

export const IDS_NOS_ECO = NOS_ECO.map((n) => n.id);
