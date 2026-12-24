import { BONUS_LIGA } from '../config';
import type { MetalId } from '../types';
import type { NomeIcone } from './icones';

export interface MetalDef {
  id: MetalId;
  nome: string;
  texto: string;
  icone: NomeIcone;
  custo: number;
  cresce: number; // quanto o custo sobe a cada nível
  max: number | null; // null = sem limite
}

/** O que o Bronze muda no jogo, para sempre. Nunca trocar um id: eles vão no save. */
export const METAIS: MetalDef[] = [
  { id: 'refrao', nome: 'Sétimo refrão', texto: 'Mais uma escolha de carta em cada subida.', icone: 'nota', custo: 3, cresce: 0, max: 1 },
  { id: 'dueto', nome: 'Terceiro dueto', texto: 'Três duetos por vez: ninguém do grupo fica sem par.', icone: 'alvorada', custo: 5, cresce: 0, max: 1 },
  { id: 'solos', nome: 'Dois solos', texto: 'Dois solos da partitura soam ao mesmo tempo.', icone: 'estrela', custo: 7, cresce: 0, max: 1 },
  { id: 'liga', nome: 'Liga forte', texto: `+${Math.round(BONUS_LIGA * 100)}% de dano a cada vez.`, icone: 'arma', custo: 2, cresce: 1, max: null },
];

export const METAL_POR_ID = Object.fromEntries(METAIS.map((m) => [m.id, m])) as Record<MetalId, MetalDef>;
