import type { HeroiId } from '../types';
import type { NomeIcone } from './icones';

export interface HabilidadeDef {
  nome: string;
  descricao: string;
  icone: NomeIcone;
  recargaS: number;
  duracaoS: number; // 0 = efeito imediato
  soChefe?: boolean;
}

export const HABILIDADES: Record<HeroiId, HabilidadeDef> = {
  bruna: { nome: 'Rufar', descricao: 'O grupo ataca duas vezes mais rápido por 8\u00a0s', icone: 'tambor', recargaS: 60, duracaoS: 8 },
  ravi: { nome: 'Nota certeira', descricao: 'Os próximos 5\u00a0s de golpes são todos críticos', icone: 'flecha', recargaS: 60, duracaoS: 5 },
  lucia: { nome: 'Estilhaço', descricao: 'O alvo recebe 50% mais dano por 10\u00a0s', icone: 'estilhaco', recargaS: 45, duracaoS: 10 },
  tome: { nome: 'Coro', descricao: 'Mais 8\u00a0s no relógio do chefe', icone: 'relogio', recargaS: 90, duracaoS: 0, soChefe: true },
  kira: { nome: 'Dedo leve', descricao: 'O próximo monstro vencido dá 10 vezes mais ouro', icone: 'ouro', recargaS: 90, duracaoS: 0 },
  icaro: { nome: 'Alvorada', descricao: 'Um golpe único que vale 30\u00a0s de dano', icone: 'alvorada', recargaS: 120, duracaoS: 0 },
};
