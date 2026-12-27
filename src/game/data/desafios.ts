import { PREMIO_LONGE, PREMIO_MAOS, PREMIO_PRESSA, PREMIO_PRIMEIRA, PREMIO_SILENCIO, PREMIO_TRES } from '../config';
import type { DesafioId } from '../types';
import type { NomeIcone } from './icones';

export interface DesafioDef {
  id: DesafioId;
  nome: string;
  regra: string;
  pedido: string; // quem pediu, e por quê
  icone: NomeIcone;
  metas: number[]; // andares, no mínimo: quem já foi bem mais longe recebe metas perto do próprio recorde
  fixas?: boolean; // as metas não sobem com o recorde
  premio: (metas: number) => string; // somando as metas já cumpridas
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Subidas com uma regra a mais, pedidas pela praça depois do final. Nunca trocar um id: eles vão no save. */
export const DESAFIOS: DesafioDef[] = [
  {
    id: 'tres',
    nome: 'Três vozes',
    regra: 'Só Bruna, Ravi e Lúcia sobem',
    pedido: 'O coro da igreja quer ouvir o começo da história, quando eram só três.',
    icone: 'espadas',
    metas: [220, 250, 280],
    premio: (n) => `+${pct(PREMIO_TRES * n)} de dano`,
  },
  {
    id: 'silencio',
    nome: 'Sem solos',
    regra: 'Ninguém usa habilidades nem duetos',
    pedido: 'O maestro da banda avisou: hoje ninguém aparece mais que ninguém.',
    icone: 'mudo',
    metas: [230, 260, 290],
    premio: (n) => `habilidades ${pct(PREMIO_SILENCIO * n)} mais rápidas`,
  },
  {
    id: 'pressa',
    nome: 'Dobrado',
    regra: 'Os chefes dão só metade do tempo',
    pedido: 'As sapateiras querem dançar, e valsa elas já ouviram.',
    icone: 'relogio',
    metas: [230, 260, 290],
    premio: (n) => `+${PREMIO_PRESSA * n} s contra chefes`,
  },
  {
    id: 'maos',
    nome: 'Mãos vazias',
    regra: 'Equipamentos não valem nada',
    pedido: 'As crianças apostaram se quem vence é a espada ou a Bruna.',
    icone: 'arma',
    metas: [210, 240, 270],
    premio: (n) => `equipamentos ${pct(PREMIO_MAOS * n)} mais fortes`,
  },
  {
    id: 'longe',
    nome: 'Longe de casa',
    regra: 'A vila não constrói nada',
    pedido: 'A vila inteira tirou o dia de folga para escutar.',
    icone: 'vila',
    metas: [230, 260, 290],
    premio: (n) => `+${pct(PREMIO_LONGE * n)} de ouro`,
  },
  {
    id: 'primeira',
    nome: 'Primeira vez',
    regra: 'Os Ecos não aumentam dano nem ouro',
    pedido: 'Quem perdeu a primeira subida pede para ver como foi.',
    icone: 'eco',
    metas: [80, 150, 220],
    fixas: true,
    premio: (n) => `+${pct(PREMIO_PRIMEIRA * n)} de Ecos`,
  },
];

export const IDS_DESAFIOS = DESAFIOS.map((d) => d.id);
export const DESAFIO_POR_ID = Object.fromEntries(DESAFIOS.map((d) => [d.id, d])) as Record<DesafioId, DesafioDef>;
