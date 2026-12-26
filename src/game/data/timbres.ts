// Timbres: o que uma peça Épica ou Lendária faz além do número. Cada tipo de peça tem três.
import { decimal } from '../format';
import type { Slot, TimbreId } from '../types';

export interface TimbreDef {
  id: TimbreId;
  slot: Slot;
  nome: string;
  /** Do grau 1 ao 5. */
  forca: number[];
  efeito: (forca: number) => string;
}

const pct = (v: number) => `${decimal(Math.round(v * 1000) / 10)}%`;

/** Nunca trocar um id: eles vão no save. A ordem decide o timbre que cada peça traz. */
export const TIMBRES: TimbreDef[] = [
  { id: 'repique', slot: 'arma', nome: 'Repique', forca: [0.08, 0.12, 0.16, 0.2, 0.25], efeito: (f) => `A habilidade deste herói tem ${pct(f)} de chance de voltar pronta na hora.` },
  { id: 'marcato', slot: 'arma', nome: 'Marcato', forca: [0.4, 0.6, 0.8, 1, 1.3], efeito: (f) => `Este herói bate ${pct(f)} mais forte em chefes.` },
  { id: 'dedilhado', slot: 'arma', nome: 'Dedilhado', forca: [0.02, 0.03, 0.04, 0.05, 0.07], efeito: (f) => `Cada toque seu soma ${pct(f)} do dano por segundo deste herói.` },
  { id: 'abafador', slot: 'armadura', nome: 'Abafador', forca: [0.05, 0.07, 0.09, 0.11, 0.13], efeito: (f) => `Golpe de chefe que passa tem ${pct(f)} de chance de não fazer nada. Soma com o dos outros heróis.` },
  { id: 'folego', slot: 'armadura', nome: 'Fôlego longo', forca: [1, 1.5, 2, 2.5, 3], efeito: (f) => `O relógio dos chefes começa com ${decimal(f)} s a mais.` },
  { id: 'compasso', slot: 'armadura', nome: 'Pé no compasso', forca: [0.06, 0.08, 0.1, 0.12, 0.15], efeito: (f) => `A habilidade deste herói volta ${pct(f)} mais cedo.` },
  { id: 'troco', slot: 'amuleto', nome: 'Troco', forca: [1, 1.5, 2, 2.5, 3.5], efeito: (f) => `Cada chefe vencido deixa ${decimal(f)} fragmentos, e mais conforme o andar.` },
  { id: 'gorjeta', slot: 'amuleto', nome: 'Gorjeta', forca: [0.2, 0.3, 0.4, 0.5, 0.6], efeito: (f) => `Chefes pagam ${pct(f)} mais ouro.` },
  { id: 'canto', slot: 'amuleto', nome: 'Canto cheio', forca: [0.1, 0.15, 0.2, 0.25, 0.35], efeito: (f) => `A habilidade deste herói é ${pct(f)} mais forte.` },
];

export const TIMBRE_POR_ID = Object.fromEntries(TIMBRES.map((x) => [x.id, x])) as Record<TimbreId, TimbreDef>;
export const timbresDo = (slot: Slot): TimbreDef[] => TIMBRES.filter((x) => x.slot === slot);
