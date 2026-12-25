import { t } from '../../idioma';
import type { NomeIcone } from './icones';
import type { Raridade, Slot } from '../types';

export const NOMES_SLOT: Record<Slot, string> = {
  arma: 'Arma',
  armadura: 'Armadura',
  amuleto: 'Amuleto',
};

export const ICONE_SLOT: Record<Slot, NomeIcone> = {
  arma: 'arma',
  armadura: 'armadura',
  amuleto: 'amuleto',
};

export const NOMES_RARIDADE: Record<Raridade, string> = {
  comum: 'Comum',
  incomum: 'Incomum',
  raro: 'Raro',
  epico: 'Épico',
  lendario: 'Lendário',
};

export const BASES_ITEM: Record<Slot, string[]> = {
  arma: ['Espada', 'Machado', 'Lança', 'Arco', 'Cajado', 'Adaga', 'Martelo', 'Foice'],
  armadura: ['Cota de Malha', 'Couraça', 'Manto', 'Gibão', 'Peitoral', 'Túnica', 'Escudo'],
  amuleto: ['Amuleto', 'Anel', 'Talismã', 'Pingente', 'Medalhão', 'Relicário'],
};

/** O save guarda o nome em português; aqui ele sai no idioma da tela. */
export function nomeDaPeca(nome: string): string {
  const base = Object.values(BASES_ITEM).flat().find((b) => nome.startsWith(`${b} `));
  return base ? `${t(base)} ${t(nome.slice(base.length + 1))}` : nome;
}

// sufixos por raridade (concordam com nomes masculinos e femininos usando "de/do/da")
export const SUFIXOS_ITEM: Record<Raridade, string[]> = {
  comum: ['de Ferro', 'de Couro', 'de Madeira', 'do Recruta', 'Simples'],
  incomum: ['de Aço', 'do Caçador', 'do Viajante', 'de Prata', 'Reforçado'],
  raro: ['Rúnico', 'do Arcano', 'da Lua', 'do Guardião', 'de Mithril'],
  epico: ['do Dragão', 'da Tempestade', 'do Abismo', 'dos Reis', 'Flamejante'],
  lendario: ['dos Ecos', 'do Fim dos Tempos', 'da Torre Eterna', 'do Primeiro Herói', 'Celestial'],
};
