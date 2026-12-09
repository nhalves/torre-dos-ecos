import type { ConstrucaoId } from '../types';

export interface ConstrucaoDef {
  id: ConstrucaoId;
  nome: string;
  emoji: string;
  ouroBase: number; // ouro/s por unidade
  custoBase: number;
}

export const CONSTRUCOES: ConstrucaoDef[] = [
  { id: 'fogueira', nome: 'Fogueira', emoji: '🔥', ouroBase: 0.5, custoBase: 15 },
  { id: 'horta', nome: 'Horta', emoji: '🥕', ouroBase: 4, custoBase: 120 },
  { id: 'mina', nome: 'Mina', emoji: '⛏️', ouroBase: 30, custoBase: 1_500 },
  { id: 'ferraria', nome: 'Ferraria', emoji: '⚒️', ouroBase: 220, custoBase: 20_000 },
  { id: 'mercado', nome: 'Mercado', emoji: '🏪', ouroBase: 1_600, custoBase: 300_000 },
  { id: 'biblioteca', nome: 'Biblioteca', emoji: '📚', ouroBase: 12_000, custoBase: 5_000_000 },
];

export const CONSTRUCAO_POR_ID = Object.fromEntries(CONSTRUCOES.map((c) => [c.id, c])) as Record<ConstrucaoId, ConstrucaoDef>;
export const IDS_CONSTRUCOES = CONSTRUCOES.map((c) => c.id);
