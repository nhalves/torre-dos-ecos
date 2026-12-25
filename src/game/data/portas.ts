// Encruzilhadas: do andar 300 em diante a escada se divide, e cada porta muda os 25 andares seguintes.
import { decimal } from '../format';
import {
  PORTA_COFRE_OURO, PORTA_COFRE_VIDA, PORTA_ESCURA_ACERTO, PORTA_ESPELHO_DANO, PORTA_ESPELHO_S, PORTA_PEDAGIO_CUSTO, PORTA_PEDAGIO_PRECO,
  PORTA_POCO_TEMPO, PORTA_SELADA_TEMPO, PORTA_SONO_MULT, PORTA_TAMBOR_RELOGIO_S, PORTA_TORTA_OURO,
} from '../config';
import type { PortaId, TipoPorta } from '../types';
import type { NomeIcone } from './icones';

export interface TipoPortaDef {
  id: TipoPorta;
  nome: string;
  /** Para quem é, na escolha automática. */
  resumo: string;
  icone: NomeIcone;
}

export type PremioDaPorta = { tipo: 'fragmentos'; valor: number } | { tipo: 'chave' | 'peca' | 'refrao' | 'ouro' };

export interface PortaDef {
  id: PortaId;
  tipo: TipoPorta;
  nome: string;
  /** O que muda lá dentro. */
  regra: string;
  /** A mesma coisa em poucas palavras, para o placar. */
  curta: string;
  premio: PremioDaPorta;
}

export const TIPOS_PORTA: TipoPortaDef[] = [
  { id: 'briga', nome: 'Briga', resumo: 'chefes mais duros, prêmios raros', icone: 'espadas' },
  { id: 'fartura', nome: 'Fartura', resumo: 'muito mais ouro', icone: 'ouro' },
  { id: 'ritmo', nome: 'Ritmo', resumo: 'para quem luta com o anel', icone: 'nota' },
  { id: 'sossego', nome: 'Sossego', resumo: 'para quem deixa o grupo lutar', icone: 'lua' },
];

const pct = (v: number) => `${Math.round(v * 100)}%`;
const num = (v: number) => decimal(v);

/** Nunca trocar um id: eles vão no save. */
export const PORTAS: PortaDef[] = [
  { id: 'sinos', tipo: 'briga', nome: 'Corredor dos sinos', regra: 'Há um chefe a cada 5 andares, e todos deixam peça.', curta: 'Chefe a cada 5 andares', premio: { tipo: 'fragmentos', valor: 1500 } },
  { id: 'rivais', tipo: 'briga', nome: 'Ala dos rivais', regra: 'Os chefes atacam duas vezes mais e misturam o golpe deles com outro.', curta: 'Chefes com dois golpes', premio: { tipo: 'chave' } },
  { id: 'selada', tipo: 'briga', nome: 'Porta selada', regra: `Os chefes dão ${pct(1 - PORTA_SELADA_TEMPO)} menos tempo.`, curta: 'Menos tempo nos chefes', premio: { tipo: 'peca' } },
  { id: 'torta', tipo: 'fartura', nome: 'Escada torta', regra: `Cada andar pede o dobro de monstros, e cada um paga ${PORTA_TORTA_OURO} vezes mais.`, curta: `Ouro ×${PORTA_TORTA_OURO}, o dobro de monstros`, premio: { tipo: 'ouro' } },
  { id: 'cofre', tipo: 'fartura', nome: 'Sala do cofre', regra: `Os chefes têm ${num(PORTA_COFRE_VIDA)} vezes a vida e pagam ${PORTA_COFRE_OURO} vezes mais ouro.`, curta: `Chefes pagam ×${PORTA_COFRE_OURO}`, premio: { tipo: 'ouro' } },
  { id: 'pedagio', tipo: 'fartura', nome: 'Ponte do pedágio', regra: `A entrada leva ${pct(PORTA_PEDAGIO_CUSTO)} do seu ouro. Lá dentro, os heróis custam ${pct(1 - PORTA_PEDAGIO_PRECO)} menos.`, curta: `Heróis ${pct(1 - PORTA_PEDAGIO_PRECO)} mais baratos`, premio: { tipo: 'ouro' } },
  { id: 'escura', tipo: 'ritmo', nome: 'Galeria escura', regra: `O anel só aparece no último instante. Cada acerto vale ${PORTA_ESCURA_ACERTO} vezes mais, e a sequência não cai com o tempo.`, curta: `Acertos ×${PORTA_ESCURA_ACERTO}, anel no escuro`, premio: { tipo: 'fragmentos', valor: 1000 } },
  { id: 'espelhos', tipo: 'ritmo', nome: 'Sala dos espelhos', regra: `O grupo bate ${pct(1 - PORTA_ESPELHO_DANO)} mais fraco, mas cada acerto no anel repete ${num(PORTA_ESPELHO_S)} s do dano dele.`, curta: 'Acertos repetem o grupo', premio: { tipo: 'fragmentos', valor: 1000 } },
  { id: 'tambores', tipo: 'ritmo', nome: 'Salão dos tambores', regra: `As habilidades voltam na metade do tempo, mas cada uma tira ${PORTA_TAMBOR_RELOGIO_S} s do relógio do chefe.`, curta: 'Habilidades voltam logo', premio: { tipo: 'fragmentos', valor: 1000 } },
  { id: 'semeco', tipo: 'sossego', nome: 'Sala sem eco', regra: 'Nenhuma habilidade funciona.', curta: 'Sem habilidades', premio: { tipo: 'refrao' } },
  { id: 'sonolenta', tipo: 'sossego', nome: 'Ala dos sonolentos', regra: `Seus toques quase não ferem. Em troca, o grupo bate ${pct(PORTA_SONO_MULT - 1)} mais forte.`, curta: `Grupo +${pct(PORTA_SONO_MULT - 1)}, toques não ferem`, premio: { tipo: 'fragmentos', valor: 600 } },
  { id: 'poco', tipo: 'sossego', nome: 'Poço das vozes', regra: `As regras do Avesso não valem, e os chefes dão ${PORTA_POCO_TEMPO} s a mais. Os monstros pagam metade do ouro.`, curta: `Sem regras, +${PORTA_POCO_TEMPO} s nos chefes`, premio: { tipo: 'fragmentos', valor: 600 } },
];

export const PORTA_POR_ID = Object.fromEntries(PORTAS.map((p) => [p.id, p])) as Record<PortaId, PortaDef>;
export const TIPO_POR_ID = Object.fromEntries(TIPOS_PORTA.map((t) => [t.id, t])) as Record<TipoPorta, TipoPortaDef>;
