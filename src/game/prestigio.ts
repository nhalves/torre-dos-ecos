import {
  ANDAR_PRESTIGIO,
  ANDARES_SALTO,
  BONUS_FURIA,
  BONUS_GANANCIA,
  BONUS_SORTE,
  CHANCE_DROP_NORMAL,
  OFFLINE_MAX_HORAS,
  HORAS_PACIENCIA,
  MEMORIA_BONUS_ECOS,
  OURO_HERANCA_BASE,
  OURO_INICIAL,
  PERDA_ACEITAVEL,
  PRESTIGIO_ANDAR_DESCONTO,
  PRESTIGIO_DIVISOR,
  PRESTIGIO_EXPOENTE,
} from './config';
import { iniciarInimigo } from './combate';
import { NOS_ECO } from './data/arvore';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, combateInicial, construcoesIniciais, recargasIniciais } from './estado';
import { ehAndarChefe } from './monstros';
import { receberNoRascunho } from './expedicoes';
import { calcularDPS } from './herois';
import { regiaoCompleta } from './memorias';
import { multOuroGlobal } from './multiplicadores';
import type { EventoJogo, GameState, NoEcoId } from './types';

export function prestigioLiberado(s: GameState): boolean {
  return s.andarMax >= ANDAR_PRESTIGIO;
}

/** Ecos ganhos: piso(((andarMáx − 25) / 5) ^ 1,5), só a partir do andar 30. */
export function ecosPorAndar(andarMax: number): number {
  if (!(andarMax >= ANDAR_PRESTIGIO)) return 0;
  const r = Math.floor(((andarMax - PRESTIGIO_ANDAR_DESCONTO) / PRESTIGIO_DIVISOR) ** PRESTIGIO_EXPOENTE);
  return Number.isFinite(r) && r > 0 ? r : 0;
}

/** Ecos de quem tocar o Sino tendo chegado a este andar, com o bônus das memórias do Céu Partido. */
function ecosNoAndar(s: GameState, andar: number): number {
  return Math.floor(ecosPorAndar(andar) * (regiaoCompleta(s, 4) ? 1 + MEMORIA_BONUS_ECOS : 1));
}

export function ecosAoPrestigiar(s: GameState): number {
  return ecosNoAndar(s, s.andarMax);
}

/** Próximo andar em que o ganho de Ecos aumenta. */
export function proximoAndarComMaisEcos(s: GameState): number {
  const atual = ecosAoPrestigiar(s);
  let a = Math.max(ANDAR_PRESTIGIO, s.andarMax + 1);
  while (ecosNoAndar(s, a) <= atual && a < s.andarMax + 10_000) a++;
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

/** Por quanto a compra multiplica dano e ouro agora, já descontados os Ecos gastos (1 = não muda). */
export function efeitoDaCompra(s: GameState, id: NoEcoId): { dano: number; ouro: number } {
  const ecos = Math.max(0, s.ecos - custoNo(s.arvoreEcos[id]));
  const depois: GameState = { ...s, ecos, arvoreEcos: { ...s.arvoreEcos, [id]: s.arvoreEcos[id] + 1 } };
  return { dano: calcularDPS(depois) / Math.max(1e-300, calcularDPS(s)), ouro: multOuroGlobal(depois) / multOuroGlobal(s) };
}

/**
 * Compra que merece destaque. Fúria e Ganância precisam render mais do que tiram (o ouro da luta
 * depende dos dois, por isso o produto); os outros bônus podem custar só um pouco da força.
 */
export function valeComprarNo(s: GameState, id: NoEcoId): boolean {
  if (!podeComprarNo(s, id)) return false;
  const e = efeitoDaCompra(s, id);
  if (id === 'furia' || id === 'ganancia') return e.dano * e.ouro > 1.0001;
  return e.dano >= 1 - PERDA_ACEITAVEL;
}

/** Gastar Ecos na árvore (o Eco gasto deixa de multiplicar dano e ouro). */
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

/**
 * Prestígio (Eco): reseta ouro, andar, heróis e acampamento; mantém Ecos, árvore, equipamentos,
 * fragmentos, conquistas, missões e estatísticas. O grupo desta subida vira o eco da próxima,
 * e quem estava em expedição é chamado de volta.
 */
export function prestigiar(estado: GameState, agora: number = Date.now(), eventos: EventoJogo[] = [], rng: () => number = Math.random): GameState {
  if (!prestigioLiberado(estado)) return estado;
  const ganho = ecosAoPrestigiar(estado);
  const s = clonarEstado(estado);
  for (const e of [...s.expedicoes]) receberNoRascunho(s, e.destino, rng, eventos);
  s.ecoAnterior = { dps: calcularDPS(s), andar: s.andarMax, herois: IDS_HEROIS.filter((id) => s.herois[id].nivel > 0) };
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
  s.recargas = recargasIniciais();
  s.combate = combateInicial();
  iniciarInimigo(s);
  return s;
}

/** O que o nó dá em um certo nível, para mostrar o antes e o depois da compra. */
export function efeitoNo(id: NoEcoId, nivel: number, fmt: (n: number) => string = String): string {
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  switch (id) {
    case 'ganancia':
      return `+${pct(BONUS_GANANCIA * nivel)} de ouro`;
    case 'furia':
      return `+${pct(BONUS_FURIA * nivel)} de dano`;
    case 'paciencia':
      return `até ${OFFLINE_MAX_HORAS + HORAS_PACIENCIA * nivel} h fora`;
    case 'heranca':
      return `começa com ${fmt(nivel > 0 ? OURO_HERANCA_BASE * 10 ** nivel : OURO_INICIAL)} de ouro`;
    case 'salto':
      return `começa no andar ${Math.max(1, ANDARES_SALTO * nivel)}`;
    case 'sorte':
      return `${pct(CHANCE_DROP_NORMAL + BONUS_SORTE * nivel)} de chance de item`;
  }
}
