import {
  BONUS_CARAVANA,
  BONUS_FURIA,
  BONUS_POR_CONQUISTA,
  CHANCE_CRITICO_BASE,
  DANO_TOQUE_BASE,
  DANO_TOQUE_FRACAO_DPS,
  FATOR_CUSTO_HEROI,
  MARCOS_HEROI,
  MEMORIA_BONUS_DANO,
  MEMORIA_BONUS_TEMPO_CHEFE,
  MULT_CRITICO,
  MULT_MARCO_HEROI,
  PASSIVA_ICARO_TEMPO_CHEFE,
  PASSIVA_LUCIA_CHEFE,
  PASSIVA_RAVI_CRITICO,
  PASSIVA_TOME_DANO,
  TEMPO_CHEFE_S,
} from './config';
import { marcosAtingidos } from './acampamento';
import { oferta, type Oferta } from './custos';
import { HEROI_POR_ID, HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { multDanoEquipamento } from './itens';
import { emExpedicao, multLembrancas } from './expedicoes';
import { regiaoCompleta } from './memorias';
import { bonusVila } from './vila';
import { multEcos } from './multiplicadores';
import type { GameState, HeroiId, ModoCompra } from './types';

function finito(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function recrutado(s: GameState, id: HeroiId): boolean {
  return s.herois[id].nivel > 0;
}

/** Quem viaja não luta, a não ser com a Caravana. */
export function lutando(s: GameState, id: HeroiId): boolean {
  return recrutado(s, id) && (s.arvoreEcos.caravana > 0 || !emExpedicao(s, id));
}

/** Custo do próximo nível: custoBase × 1,07^nível. */
export function custoNivelHeroi(id: HeroiId, nivel: number): number {
  return HEROI_POR_ID[id].custoBase * FATOR_CUSTO_HEROI ** nivel;
}

export function ofertaHeroi(s: GameState, id: HeroiId, modo: ModoCompra): Oferta {
  const def = HEROI_POR_ID[id];
  const nivel = s.herois[id].nivel;
  // recrutar compra sempre exatamente 1 nível
  const m: ModoCompra = nivel === 0 ? 1 : modo;
  return oferta(m, def.custoBase, FATOR_CUSTO_HEROI, nivel, s.ouro);
}

export function comprarNiveisHeroi(estado: GameState, id: HeroiId, modo: ModoCompra): GameState {
  const o = ofertaHeroi(estado, id, modo);
  if (!o.podeComprar) return estado;
  const s = clonarEstado(estado);
  s.ouro = Math.max(0, s.ouro - o.custo);
  s.herois[id].nivel += o.quantidade;
  s.estatisticas.niveisComprados += o.quantidade;
  return s;
}

/** Dano de um herói sem bônus globais: danoBase × nível × 2^marcos × equipamento. */
export function danoHeroi(s: GameState, id: HeroiId): number {
  const h = s.herois[id];
  if (h.nivel <= 0) return 0;
  const marcos = marcosAtingidos(h.nivel, MARCOS_HEROI);
  return finito(HEROI_POR_ID[id].danoBase * h.nivel * MULT_MARCO_HEROI ** marcos * multDanoEquipamento(h, bonusVila(s, 'ferraria')) * multLembrancas(s, id));
}

export function chanceCritico(s: GameState): number {
  return Math.min(1, CHANCE_CRITICO_BASE + (recrutado(s, 'ravi') ? PASSIVA_RAVI_CRITICO : 0));
}

/** Multiplicador global de dano: Tomé, Ecos, Fúria, conquistas, memórias e Caravana. */
export function multDanoGlobal(s: GameState): number {
  const tome = recrutado(s, 'tome') ? 1 + PASSIVA_TOME_DANO : 1;
  const furia = 1 + BONUS_FURIA * s.arvoreEcos.furia;
  const conquistas = 1 + BONUS_POR_CONQUISTA * s.conquistas.length;
  const memorias = regiaoCompleta(s, 0) ? 1 + MEMORIA_BONUS_DANO : 1;
  const caravana = s.arvoreEcos.caravana > 0 ? 1 + BONUS_CARAVANA * s.expedicoes.filter((e) => e.resta > 0).length : 1;
  return tome * multEcos(s) * furia * conquistas * memorias * caravana;
}

/** DPS do grupo — ponto único. O crítico entra como valor esperado. */
export function calcularDPS(s: GameState, contraChefe = false): number {
  let soma = 0;
  for (const h of HEROIS) if (lutando(s, h.id)) soma += danoHeroi(s, h.id);
  const crit = 1 + chanceCritico(s) * (MULT_CRITICO - 1);
  const chefe = contraChefe && recrutado(s, 'lucia') ? 1 + PASSIVA_LUCIA_CHEFE : 1;
  return finito(soma * multDanoGlobal(s) * crit * chefe);
}

/** Dano de um toque: 1 + 5% do DPS do grupo. */
export function danoToque(s: GameState): number {
  return finito(DANO_TOQUE_BASE + DANO_TOQUE_FRACAO_DPS * calcularDPS(s));
}

export function tempoChefe(s: GameState): number {
  return TEMPO_CHEFE_S + (recrutado(s, 'icaro') ? PASSIVA_ICARO_TEMPO_CHEFE : 0) + (regiaoCompleta(s, 1) ? MEMORIA_BONUS_TEMPO_CHEFE : 0);
}
