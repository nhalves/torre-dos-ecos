import type { HeroiId } from '../types';
import { CUSTO_BASE_BRUNA } from '../config';

export interface HeroiDef {
  id: HeroiId;
  nome: string;
  titulo: string;
  funcao: 'Dano' | 'Suporte';
  danoBase: number;
  custoRecrutar: number; // 0 = inicial
  custoBase: number; // base do custo de nível
  passiva: string;
  instrumento: string;
  procura: string; // o som que perdeu na torre
}

export const HEROIS: HeroiDef[] = [
  { id: 'bruna', nome: 'Bruna', titulo: 'a Guerreira', funcao: 'Dano', danoBase: 5, custoRecrutar: 0, custoBase: CUSTO_BASE_BRUNA, passiva: '', instrumento: 'Tambor', procura: 'a marcha da companhia que ela perdeu' },
  { id: 'ravi', nome: 'Ravi', titulo: 'o Arqueiro', funcao: 'Dano', danoBase: 22, custoRecrutar: 250, custoBase: 250, passiva: '+5% de chance de crítico para o grupo', instrumento: 'Viola', procura: 'o assobio do irmão mais novo' },
  { id: 'lucia', nome: 'Lúcia', titulo: 'a Maga', funcao: 'Dano', danoBase: 110, custoRecrutar: 4_000, custoBase: 4_000, passiva: '+25% de dano contra chefes', instrumento: 'Harpa de vidro', procura: 'a própria voz: ela conjura em silêncio' },
  { id: 'tome', nome: 'Tomé', titulo: 'o Clérigo', funcao: 'Suporte', danoBase: 40, custoRecrutar: 50_000, custoBase: 50_000, passiva: '+15% de dano para o grupo', instrumento: 'Órgão', procura: 'a oração que esqueceu no meio' },
  { id: 'kira', nome: 'Kira', titulo: 'a Ladina', funcao: 'Dano', danoBase: 900, custoRecrutar: 600_000, custoBase: 600_000, passiva: '+20% de ouro por monstro', instrumento: 'Marimba', procura: 'o nome verdadeiro dela' },
  { id: 'icaro', nome: 'Ícaro', titulo: 'o Paladino', funcao: 'Dano', danoBase: 6_500, custoRecrutar: 8_000_000, custoBase: 8_000_000, passiva: '+5 s no relógio do chefe', instrumento: 'Trombeta', procura: 'o toque de retirada que ele não deu' },
];

export const HEROI_POR_ID = Object.fromEntries(HEROIS.map((h) => [h.id, h])) as Record<HeroiId, HeroiDef>;
export const IDS_HEROIS = HEROIS.map((h) => h.id);
