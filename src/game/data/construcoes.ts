import type { NomeIcone } from './icones';
import type { ConstrucaoId } from '../types';

export interface ConstrucaoDef {
  id: ConstrucaoId;
  nome: string;
  icone: NomeIcone;
  custoBase: number;
}

export const CONSTRUCOES: ConstrucaoDef[] = [
  { id: 'fogueira', nome: 'Fogueira', icone: 'fogo', custoBase: 15 },
  { id: 'horta', nome: 'Horta', icone: 'broto', custoBase: 400 },
  { id: 'mina', nome: 'Mina', icone: 'picareta', custoBase: 5_000 },
  { id: 'ferraria', nome: 'Ferraria', icone: 'bigorna', custoBase: 60_000 },
  { id: 'mercado', nome: 'Mercado', icone: 'loja', custoBase: 600_000 },
  { id: 'biblioteca', nome: 'Biblioteca', icone: 'livro', custoBase: 5_000_000 },
];

export const CONSTRUCAO_POR_ID = Object.fromEntries(CONSTRUCOES.map((c) => [c.id, c])) as Record<ConstrucaoId, ConstrucaoDef>;
export const IDS_CONSTRUCOES = CONSTRUCOES.map((c) => c.id);
