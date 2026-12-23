import type { NomeIcone } from './icones';
import type { ConstrucaoId } from '../types';

export interface ConstrucaoDef {
  id: ConstrucaoId;
  nome: string;
  icone: NomeIcone;
  ouroBase: number; // ouro/s por unidade
  custoBase: number;
}

export const CONSTRUCOES: ConstrucaoDef[] = [
  { id: 'fogueira', nome: 'Fogueira', icone: 'fogo', ouroBase: 0.5, custoBase: 15 },
  { id: 'horta', nome: 'Horta', icone: 'broto', ouroBase: 4, custoBase: 120 },
  { id: 'mina', nome: 'Mina', icone: 'picareta', ouroBase: 30, custoBase: 1_500 },
  { id: 'ferraria', nome: 'Ferraria', icone: 'bigorna', ouroBase: 220, custoBase: 20_000 },
  { id: 'mercado', nome: 'Mercado', icone: 'loja', ouroBase: 1_600, custoBase: 300_000 },
  { id: 'biblioteca', nome: 'Biblioteca', icone: 'livro', ouroBase: 12_000, custoBase: 5_000_000 },
];

export const CONSTRUCAO_POR_ID = Object.fromEntries(CONSTRUCOES.map((c) => [c.id, c])) as Record<ConstrucaoId, ConstrucaoDef>;
export const IDS_CONSTRUCOES = CONSTRUCOES.map((c) => c.id);
