import type { NomeIcone } from './icones';
import type { NoEcoId } from '../types';

export interface NoEcoDef {
  id: NoEcoId;
  nome: string;
  icone: NomeIcone;
  descricao: string;
  max: number | null; // null = sem limite
}

export const NOS_ECO: NoEcoDef[] = [
  { id: 'ganancia', nome: 'Ganância', icone: 'ouro', descricao: '+25% de ouro por nível', max: null },
  { id: 'furia', nome: 'Fúria', icone: 'fogo', descricao: '+25% de dano por nível', max: null },
  { id: 'paciencia', nome: 'Paciência', icone: 'ampulheta', descricao: '+2 h de limite offline por nível', max: 4 },
  { id: 'heranca', nome: 'Herança', icone: 'coroa', descricao: 'Começa cada subida com 1.000 × 10^nível de ouro', max: null },
  { id: 'salto', nome: 'Salto', icone: 'asa', descricao: 'Começa cada subida no andar 5 × nível', max: 10 },
  { id: 'sorte', nome: 'Sorte', icone: 'trevo', descricao: '+1% de chance de drop por nível', max: 5 },
];

export const IDS_NOS_ECO = NOS_ECO.map((n) => n.id);
