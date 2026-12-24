import type { NomeIcone } from './icones';
import type { NoEcoId } from '../types';

export type CaminhoId = 'torre' | 'compasso' | 'vigilia' | 'estrada';

export interface CaminhoDef {
  id: CaminhoId;
  nome: string;
  descricao: string;
}

/** As quatro pautas da Partitura do Sino. */
export const CAMINHOS: CaminhoDef[] = [
  { id: 'torre', nome: 'Voz da torre', descricao: 'Ajuda qualquer jeito de jogar' },
  { id: 'compasso', nome: 'Compasso', descricao: 'Para quem toca junto' },
  { id: 'vigilia', nome: 'Vigília', descricao: 'Para deixar o grupo lutar sozinho' },
  { id: 'estrada', nome: 'Estrada', descricao: 'Para viagens e achados' },
];

export interface NoEcoDef {
  id: NoEcoId;
  caminho: CaminhoId;
  nome: string;
  icone: NomeIcone;
  custoBase: number; // dobra a cada nível
  max: number | null; // null = sem limite
  solo?: boolean; // nota final do caminho: só uma pode soar por vez
}

/** Nunca trocar um id: eles vão no save. */
export const NOS_ECO: NoEcoDef[] = [
  { id: 'furia', caminho: 'torre', nome: 'Fúria', icone: 'fogo', custoBase: 1, max: null },
  { id: 'ganancia', caminho: 'torre', nome: 'Ganância', icone: 'ouro', custoBase: 1, max: null },
  { id: 'heranca', caminho: 'torre', nome: 'Herança', icone: 'coroa', custoBase: 1, max: null },
  { id: 'salto', caminho: 'torre', nome: 'Salto', icone: 'asa', custoBase: 1, max: 10 },
  { id: 'pulso', caminho: 'compasso', nome: 'Pulso', icone: 'toque', custoBase: 1, max: 5 },
  { id: 'embalo', caminho: 'compasso', nome: 'Embalo', icone: 'nota', custoBase: 2, max: 3 },
  { id: 'ouvido', caminho: 'compasso', nome: 'Ouvido', icone: 'alvo', custoBase: 2, max: 3 },
  { id: 'notaCheia', caminho: 'compasso', nome: 'Nota cheia', icone: 'tambor', custoBase: 12, max: 1, solo: true },
  { id: 'paciencia', caminho: 'vigilia', nome: 'Paciência', icone: 'ampulheta', custoBase: 1, max: 4 },
  { id: 'sonho', caminho: 'vigilia', nome: 'Sonho', icone: 'lua', custoBase: 1, max: 5 },
  { id: 'maoFirme', caminho: 'vigilia', nome: 'Mão firme', icone: 'auto', custoBase: 2, max: 3 },
  { id: 'ronda', caminho: 'vigilia', nome: 'Ronda', icone: 'torre', custoBase: 12, max: 1, solo: true },
  { id: 'sorte', caminho: 'estrada', nome: 'Sorte', icone: 'trevo', custoBase: 1, max: 5 },
  { id: 'bagagem', caminho: 'estrada', nome: 'Bagagem', icone: 'mochila', custoBase: 1, max: 5 },
  { id: 'passoLeve', caminho: 'estrada', nome: 'Passo leve', icone: 'bussola', custoBase: 2, max: 3 },
  { id: 'caravana', caminho: 'estrada', nome: 'Caravana', icone: 'tenda', custoBase: 12, max: 1, solo: true },
];

export const NO_POR_ID = Object.fromEntries(NOS_ECO.map((n) => [n.id, n])) as Record<NoEcoId, NoEcoDef>;
export const IDS_NOS_ECO = NOS_ECO.map((n) => n.id);
