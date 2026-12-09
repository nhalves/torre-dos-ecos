import type { HeroiId } from '../types';
import { CUSTO_BASE_BRUNA } from '../config';

export interface HeroiDef {
  id: HeroiId;
  nome: string;
  titulo: string;
  emoji: string;
  funcao: 'Dano' | 'Suporte';
  danoBase: number;
  custoRecrutar: number; // 0 = inicial
  custoBase: number; // base do custo de nível
  passiva: string;
}

export const HEROIS: HeroiDef[] = [
  { id: 'bruna', nome: 'Bruna', titulo: 'a Guerreira', emoji: '⚔️', funcao: 'Dano', danoBase: 5, custoRecrutar: 0, custoBase: CUSTO_BASE_BRUNA, passiva: '—' },
  { id: 'ravi', nome: 'Ravi', titulo: 'o Arqueiro', emoji: '🏹', funcao: 'Dano', danoBase: 22, custoRecrutar: 250, custoBase: 250, passiva: '+5% chance de crítico do grupo' },
  { id: 'lucia', nome: 'Lúcia', titulo: 'a Maga', emoji: '🔮', funcao: 'Dano', danoBase: 110, custoRecrutar: 4_000, custoBase: 4_000, passiva: 'Dano em chefes +25%' },
  { id: 'tome', nome: 'Tomé', titulo: 'o Clérigo', emoji: '✨', funcao: 'Suporte', danoBase: 40, custoRecrutar: 50_000, custoBase: 50_000, passiva: 'Dano do grupo +15%' },
  { id: 'kira', nome: 'Kira', titulo: 'a Ladina', emoji: '🗡️', funcao: 'Dano', danoBase: 900, custoRecrutar: 600_000, custoBase: 600_000, passiva: 'Ouro por monstro +20%' },
  { id: 'icaro', nome: 'Ícaro', titulo: 'o Paladino', emoji: '🛡️', funcao: 'Dano', danoBase: 6_500, custoRecrutar: 8_000_000, custoBase: 8_000_000, passiva: 'Tempo de chefe +5 s' },
];

export const HEROI_POR_ID = Object.fromEntries(HEROIS.map((h) => [h.id, h])) as Record<HeroiId, HeroiDef>;
export const IDS_HEROIS = HEROIS.map((h) => h.id);
