// Partitura do Sino: onde os Ecos viram bônus permanentes. Eco gasto continua multiplicando dano e ouro.
import { decimal } from './format';
import {
  ANDARES_SALTO,
  BONUS_BAGAGEM,
  BONUS_CARAVANA,
  BONUS_FURIA,
  BONUS_GANANCIA,
  BONUS_MAO_FIRME,
  BONUS_PASSO_LEVE,
  BONUS_RONDA,
  BONUS_SONHO,
  BONUS_SORTE,
  CHANCE_DROP_NORMAL,
  EMBALO_ACERTOS,
  FORCA_AUTOMATICA,
  HORAS_PACIENCIA,
  JANELA_OUVIDO_S,
  JANELA_PERFEITO_S,
  MULT_PERFEITO,
  NIVEIS_PARA_SOLO,
  NOTA_CHEIA_A_CADA,
  OFFLINE_FRACAO_COMBATE,
  OFFLINE_MAX_HORAS,
  OURO_HERANCA_BASE,
  OURO_INICIAL,
  PULSO_TOQUES,
  REFRAO_BIS_ACERTOS,
  RONDA_ESPERA_S,
  SEGUNDOS_NOTA_CHEIA,
  SEMANA_ACERTO,
  SEQUENCIA_MAX,
} from './config';
import { temCondicao } from './condicoes';
import { NO_POR_ID, NOS_ECO, type CaminhoId } from './data/arvore';
import { arvoreInicial, clonarEstado } from './estado';
import { temRefrao } from './refroes';
import type { GameState, NoEcoId } from './types';

/** Custo do próximo nível: custoBase × 2^nível. */
export function custoNo(id: NoEcoId, nivel: number): number {
  return NO_POR_ID[id].custoBase * 2 ** nivel;
}

/** Ecos que já estão na partitura. */
export function ecosGastos(s: GameState): number {
  return NOS_ECO.reduce((t, n) => t + n.custoBase * (2 ** s.arvoreEcos[n.id] - 1), 0);
}

export function ecosAcumulados(s: GameState): number {
  return s.ecos + ecosGastos(s);
}

export function noNoMaximo(s: GameState, id: NoEcoId): boolean {
  const { max } = NO_POR_ID[id];
  return max !== null && s.arvoreEcos[id] >= max;
}

/** Níveis comprados em um caminho, sem contar o solo. */
export function niveisDoCaminho(s: GameState, caminho: CaminhoId): number {
  return NOS_ECO.filter((n) => n.caminho === caminho && !n.solo).reduce((t, n) => t + s.arvoreEcos[n.id], 0);
}

/** Os solos que estão soando. */
export function solosAtivos(s: GameState): NoEcoId[] {
  return NOS_ECO.filter((n) => n.solo && s.arvoreEcos[n.id] > 0).map((n) => n.id);
}

/** Um solo por vez, ou dois com o Sino refundido. */
export const maxSolos = (s: GameState): number => 1 + s.metal.compras.solos;

/** O que impede de comprar, além de faltar Eco. */
export type Trava = { tipo: 'niveis'; faltam: number } | { tipo: 'outroSolo'; ids: NoEcoId[] };

export function travaDoNo(s: GameState, id: NoEcoId): Trava | null {
  const def = NO_POR_ID[id];
  if (!def.solo || s.arvoreEcos[id] > 0) return null;
  const soando = solosAtivos(s);
  if (soando.length >= maxSolos(s)) return { tipo: 'outroSolo', ids: soando };
  const faltam = NIVEIS_PARA_SOLO - niveisDoCaminho(s, def.caminho);
  return faltam > 0 ? { tipo: 'niveis', faltam } : null;
}

export function podeComprarNo(s: GameState, id: NoEcoId): boolean {
  return !noNoMaximo(s, id) && travaDoNo(s, id) === null && s.ecos >= custoNo(id, s.arvoreEcos[id]);
}

export function comprarNo(estado: GameState, id: NoEcoId): GameState {
  if (!podeComprarNo(estado, id)) return estado;
  const s = clonarEstado(estado);
  s.ecos -= custoNo(id, s.arvoreEcos[id]);
  s.arvoreEcos[id]++;
  return s;
}

/** Devolve todos os Ecos da partitura. Vale uma vez por subida. */
export function podeRefazer(s: GameState): boolean {
  return !s.partituraRefeita && ecosGastos(s) > 0;
}

export function refazerPartitura(estado: GameState): GameState {
  if (!podeRefazer(estado)) return estado;
  const s = clonarEstado(estado);
  s.ecos = ecosAcumulados(s);
  s.arvoreEcos = arvoreInicial();
  s.partituraRefeita = true;
  return s;
}

// ---------- O que cada nota faz ----------

export const janelaDoCompasso = (s: GameState) => JANELA_PERFEITO_S + JANELA_OUVIDO_S * s.arvoreEcos.ouvido;
export const multAcerto = (s: GameState) => (MULT_PERFEITO + PULSO_TOQUES * s.arvoreEcos.pulso) * (temCondicao(s, 'ouvido') ? SEMANA_ACERTO : 1);
export const sequenciaMax = (s: GameState) => SEQUENCIA_MAX + EMBALO_ACERTOS * s.arvoreEcos.embalo + (temRefrao(s, 'bis') ? REFRAO_BIS_ACERTOS : 0);
export const forcaAutomatica = (s: GameState) => (temRefrao(s, 'semEnsaio') ? Math.max(1, forcaDoAuto(s)) : forcaDoAuto(s));
const forcaDoAuto = (s: GameState) => FORCA_AUTOMATICA + BONUS_MAO_FIRME * s.arvoreEcos.maoFirme;
export const rondando = (s: GameState) => s.arvoreEcos.ronda > 0 && s.combate.quieto >= RONDA_ESPERA_S;

const pct = (n: number) => `${Math.round(n * 100)}%`;
const seg = (n: number) => `${decimal(n.toFixed(2))} s`;

/** O que o nó dá em um certo nível, para mostrar o antes e o depois da compra. */
export function efeitoNo(id: NoEcoId, nivel: number, fmt: (n: number) => string = String): string {
  switch (id) {
    case 'ganancia':
      return `+${pct(BONUS_GANANCIA * nivel)} de ouro`;
    case 'furia':
      return `+${pct(BONUS_FURIA * nivel)} de dano`;
    case 'heranca':
      return `começa com ${fmt(nivel > 0 ? OURO_HERANCA_BASE * 10 ** nivel : OURO_INICIAL)} de ouro`;
    case 'salto':
      return `começa no andar ${Math.max(1, ANDARES_SALTO * nivel)}`;
    case 'pulso':
      return `acerto no anel vale ${MULT_PERFEITO + PULSO_TOQUES * nivel} toques`;
    case 'embalo':
      return `sequência cresce até ${SEQUENCIA_MAX + EMBALO_ACERTOS * nivel} acertos`;
    case 'ouvido':
      return `margem de ${seg(JANELA_PERFEITO_S + JANELA_OUVIDO_S * nivel)} para acertar`;
    case 'notaCheia':
      return `a cada ${NOTA_CHEIA_A_CADA} acertos seguidos, um golpe de ${SEGUNDOS_NOTA_CHEIA} s de dano`;
    case 'paciencia':
      return `até ${OFFLINE_MAX_HORAS + HORAS_PACIENCIA * nivel} h de ganho fora`;
    case 'sonho':
      return `${pct(OFFLINE_FRACAO_COMBATE + BONUS_SONHO * nivel)} do ouro da luta quando fora`;
    case 'maoFirme':
      return `habilidades no Auto com ${pct(FORCA_AUTOMATICA + BONUS_MAO_FIRME * nivel)} da força`;
    case 'ronda':
      return `+${pct(BONUS_RONDA)} de dano após ${RONDA_ESPERA_S} s sem tocar no inimigo, e também fora do jogo`;
    case 'sorte':
      return `${pct(CHANCE_DROP_NORMAL + BONUS_SORTE * nivel)} de chance de item`;
    case 'bagagem':
      return `+${pct(BONUS_BAGAGEM * nivel)} de fragmentos`;
    case 'passoLeve':
      return `viagens ${pct(BONUS_PASSO_LEVE * nivel)} mais rápidas`;
    case 'caravana':
      return `quem viaja continua lutando, e cada um dá +${pct(BONUS_CARAVANA)} de dano ao grupo`;
  }
}
