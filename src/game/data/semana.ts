import { decimal } from '../format';
import { MULT_CHEFES_BRAVOS, SEMANA_ACERTO, SEMANA_COURO, SEMANA_DOURADO, SEMANA_FOLEGO, SEMANA_GARGANTA, SEMANA_MONSTROS, TEMPO_DESAFIO_PRESSA } from '../config';
import type { CondicaoId } from '../types';
import type { NomeIcone } from './icones';

export interface CondicaoDef {
  id: CondicaoId;
  tipo: 'aperto' | 'ajuda';
  nome: string;
  texto: string;
  icone: NomeIcone;
}

const x = (n: number) => decimal(n);

/** Cada semana sorteia um aperto e uma ajuda. Mudar a ordem muda as semanas: ao criar outra, pôr no fim. */
export const CONDICOES: CondicaoDef[] = [
  { id: 'pressa', tipo: 'aperto', nome: 'Relógio curto', icone: 'relogio', texto: `Os chefes dão só ${TEMPO_DESAFIO_PRESSA === 0.5 ? 'metade' : `${Math.round(TEMPO_DESAFIO_PRESSA * 100)}%`} do tempo.` },
  { id: 'bravos', tipo: 'aperto', nome: 'Chefes bravos', icone: 'caveira', texto: `Os chefes tentam golpes ${x(1 / MULT_CHEFES_BRAVOS)} vezes mais rápido.` },
  { id: 'couro', tipo: 'aperto', nome: 'Couro grosso', icone: 'armadura', texto: `Os monstros comuns têm ${x(SEMANA_COURO)} vezes mais vida.` },
  { id: 'trio', tipo: 'aperto', nome: 'Só três vozes', icone: 'espadas', texto: 'A praça emprestou só três heróis.' },
  { id: 'folego', tipo: 'aperto', nome: 'Fôlego curto', icone: 'folego', texto: `As habilidades demoram ${Math.round((SEMANA_FOLEGO - 1) * 100)}% a mais para voltar.` },

  { id: 'feira', tipo: 'ajuda', nome: 'Dia de feira', icone: 'ouro', texto: `Um em cada ${Math.round(1 / SEMANA_DOURADO)} monstros aparece dourado e paga 12 vezes mais.` },
  { id: 'garganta', tipo: 'ajuda', nome: 'Garganta quente', icone: 'rapido', texto: `As habilidades voltam ${x(1 / SEMANA_GARGANTA)} vezes mais rápido.` },
  { id: 'ouvido', tipo: 'ajuda', nome: 'Ouvido afinado', icone: 'alvo', texto: `Cada acerto no anel bate ${x(SEMANA_ACERTO)} vezes mais forte.` },
  { id: 'degraus', tipo: 'ajuda', nome: 'Degraus curtos', icone: 'escada', texto: `Cada andar pede ${SEMANA_MONSTROS} monstros em vez de 10.` },
  { id: 'ensaiado', tipo: 'ajuda', nome: 'Já ensaiado', icone: 'nota', texto: 'A tentativa começa com dois refrões do mesmo estilo.' },
];

export const CONDICAO_POR_ID = Object.fromEntries(CONDICOES.map((c) => [c.id, c])) as Record<CondicaoId, CondicaoDef>;
