import type { ManiaId } from '../types';
import type { NomeIcone } from './icones';

export interface ManiaDef {
  id: ManiaId;
  de: number; // andar em que começa a aparecer
  nome: string;
  icone: NomeIcone;
  pede: string; // o que fazer, na etiqueta embaixo da vida
  licao: string; // a frase das primeiras vezes
  bem: string; // o que aparece quando a pessoa responde direito
  mal: string;
}

/** Um monstro em cada cinco tem uma destas, e cada uma pede um jeito de lutar. */
export const MANIAS: ManiaDef[] = [
  { id: 'fujao', de: 3, nome: 'Fujão', icone: 'rapido', pede: 'derrube antes que fuja', licao: 'Ele vai fugir com o ouro: ataque sem parar', bem: 'Pegou o fujão!', mal: 'Fugiu com o ouro' },
  { id: 'casca', de: 6, nome: 'Casca dura', icone: 'armadura', pede: 'quebre no anel', licao: 'A casca segura o grupo: acerte o anel ou use uma habilidade', bem: 'Casca quebrada!', mal: 'A casca caiu sozinha' },
  { id: 'ouvido', de: 13, nome: 'Ouvido fino', icone: 'som', pede: 'toque só no anel', licao: 'Tocar fora do anel cura o monstro: acerte o tempo ou espere', bem: 'Nem ouviu chegar!', mal: 'Ouviu e se curou' },
  { id: 'alarme', de: 22, nome: 'Alarme', icone: 'aviso', pede: 'cale com uma habilidade', licao: 'Ele vai chamar ajuda e se curar: use uma habilidade', bem: 'Alarme calado!', mal: 'A ajuda chegou: ele se curou' },
];

export const MANIA_POR_ID = Object.fromEntries(MANIAS.map((m) => [m.id, m])) as Record<ManiaId, ManiaDef>;
