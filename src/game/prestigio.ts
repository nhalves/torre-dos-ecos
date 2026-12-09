import {
  ANDAR_PRESTIGIO,
  ANDARES_SALTO,
  BONUS_POR_ECO,
  OURO_HERANCA_BASE,
  OURO_INICIAL,
  PRESTIGIO_ANDAR_DESCONTO,
  PRESTIGIO_DIVISOR,
  PRESTIGIO_EXPOENTE,
} from './config';
import { iniciarInimigo } from './combate';
import { NOS_ECO } from './data/arvore';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, construcoesIniciais } from './estado';
import { ehAndarChefe } from './monstros';
import type { GameState, NoEcoId } from './types';

export function prestigioLiberado(s: GameState): boolean {
  return s.andarMax >= ANDAR_PRESTIGIO;
}

/** Ecos ganhos: piso(((andarMáx − 25) / 5) ^ 1,5), só a partir do andar 30. */
export function ecosPorAndar(andarMax: number): number {
  if (!(andarMax >= ANDAR_PRESTIGIO)) return 0;
  const r = Math.floor(((andarMax - PRESTIGIO_ANDAR_DESCONTO) / PRESTIGIO_DIVISOR) ** PRESTIGIO_EXPOENTE);
  return Number.isFinite(r) && r > 0 ? r : 0;
}

export function ecosAoPrestigiar(s: GameState): number {
  return ecosPorAndar(s.andarMax);
}

/** Próximo andar em que o ganho de Ecos aumenta. */
export function proximoAndarComMaisEcos(s: GameState): number {
  const atual = ecosAoPrestigiar(s);
  let a = Math.max(ANDAR_PRESTIGIO, s.andarMax + 1);
  while (ecosPorAndar(a) <= atual && a < s.andarMax + 10_000) a++;
  return a;
}

export function custoNo(nivel: number): number {
  return 2 ** nivel;
}

export function noNoMaximo(s: GameState, id: NoEcoId): boolean {
  const def = NOS_ECO.find((n) => n.id === id)!;
  return def.max !== null && s.arvoreEcos[id] >= def.max;
}

export function podeComprarNo(s: GameState, id: NoEcoId): boolean {
  return !noNoMaximo(s, id) && s.ecos >= custoNo(s.arvoreEcos[id]);
}

/** Gastar Ecos na árvore (o Eco gasto deixa de dar +5%). */
export function comprarNo(estado: GameState, id: NoEcoId): GameState {
  if (!podeComprarNo(estado, id)) return estado;
  const s = clonarEstado(estado);
  s.ecos -= custoNo(s.arvoreEcos[id]);
  s.arvoreEcos[id]++;
  return s;
}

export function ouroInicialRun(s: GameState): number {
  const n = s.arvoreEcos.heranca;
  return n > 0 ? OURO_HERANCA_BASE * 10 ** n : OURO_INICIAL;
}

export function andarInicialRun(s: GameState): number {
  let andar = Math.max(1, ANDARES_SALTO * s.arvoreEcos.salto);
  if (ehAndarChefe(andar)) andar--; // não começa de cara num chefe
  return Math.max(1, andar);
}

export function bonusEcosNaoGastos(s: GameState): number {
  return BONUS_POR_ECO * s.ecos;
}

/**
 * Prestígio (Eco): reseta ouro, andar, heróis e acampamento; mantém Ecos, árvore, equipamentos,
 * fragmentos, conquistas, missões e estatísticas.
 */
export function prestigiar(estado: GameState, agora: number = Date.now()): GameState {
  if (!prestigioLiberado(estado)) return estado;
  const ganho = ecosAoPrestigiar(estado);
  const s = clonarEstado(estado);
  s.ecos += ganho;
  s.estatisticas.ecosTotais += ganho;
  s.estatisticas.prestigios++;
  s.estatisticas.ouroNaRun = 0;
  s.estatisticas.inicioRun = agora;
  s.ouro = ouroInicialRun(s);
  s.andarAtual = andarInicialRun(s);
  s.andarMax = s.andarAtual;
  s.monstrosNoAndar = 0;
  for (const id of IDS_HEROIS) s.herois[id].nivel = id === 'bruna' ? 1 : 0; // equipamento fica
  s.construcoes = construcoesIniciais();
  s.combate = { hp: 1, hpMax: 1, chefeTempoRestante: null, espera: 0, autoSubir: true };
  iniciarInimigo(s);
  return s;
}
