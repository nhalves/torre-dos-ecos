import { FATOR_CUSTO_CONSTRUCAO, FRACAO_REVELAR_CONSTRUCAO, MARCOS_CONSTRUCAO, MARCOS_VILA, MULT_MARCO_CONSTRUCAO, OURO_MAXIMO } from './config';
import { vilaParada } from './condicoes';
import { CONSTRUCAO_POR_ID, CONSTRUCOES } from './data/construcoes';
import { custoN, maxCompravel, oferta, type Oferta } from './custos';
import { clonarEstado } from './estado';
import { multOuroGlobal } from './multiplicadores';
import type { ConstrucaoId, GameState, ModoCompra } from './types';

export function marcosAtingidos(quantidade: number, marcos: number[]): number {
  return marcos.filter((m) => quantidade >= m).length;
}

export function proximoMarco(quantidade: number, marcos: number[]): number | null {
  return marcos.find((m) => quantidade < m) ?? null;
}

/** Custo da próxima unidade: custoBase × 1,15^quantidade. */
export function custoConstrucao(id: ConstrucaoId, quantidade: number): number {
  return CONSTRUCAO_POR_ID[id].custoBase * FATOR_CUSTO_CONSTRUCAO ** quantidade;
}

/** Produção de uma construção, sem os multiplicadores globais. */
export function producaoBase(id: ConstrucaoId, quantidade: number): number {
  const def = CONSTRUCAO_POR_ID[id];
  const marcos = marcosAtingidos(quantidade, MARCOS_CONSTRUCAO);
  return def.ouroBase * quantidade * MULT_MARCO_CONSTRUCAO ** marcos;
}

/** Ouro por segundo do acampamento — ponto único com os multiplicadores globais. */
export function calcularOuroPorSegundo(s: GameState): number {
  let total = 0;
  for (const c of CONSTRUCOES) total += producaoBase(c.id, s.construcoes[c.id]);
  const r = total * multOuroGlobal(s);
  return r > 0 ? Math.min(OURO_MAXIMO, r) : 0;
}

export function ofertaConstrucao(s: GameState, id: ConstrucaoId, modo: ModoCompra): Oferta {
  const def = CONSTRUCAO_POR_ID[id];
  const ateMarco = modo === 'marco' ? ofertaAteMarco(s, id) : null;
  if (ateMarco) return ateMarco;
  const o = oferta(modo === 'marco' ? 1 : modo, def.custoBase, FATOR_CUSTO_CONSTRUCAO, s.construcoes[id], s.ouro);
  return vilaParada(s) ? { ...o, podeComprar: false } : o;
}

/** Construção aparece como "???" até o jogador ter 50% do custo (ou já ter comprado alguma vez). */
export function construcaoRevelada(s: GameState, id: ConstrucaoId): boolean {
  if (s.construcoes[id] > 0 || s.estatisticas.construcoesCompradas[id] > 0) return true;
  return s.ouro >= custoConstrucao(id, 0) * FRACAO_REVELAR_CONSTRUCAO;
}

export function comprarConstrucao(estado: GameState, id: ConstrucaoId, modo: ModoCompra): GameState {
  const o = ofertaConstrucao(estado, id, modo);
  return o.podeComprar ? pagarConstrucao(estado, id, o) : estado;
}

/** O que falta para o próximo marco, tudo de uma vez (null se não há mais marcos). */
export function ofertaAteMarco(s: GameState, id: ConstrucaoId): Oferta | null {
  const atual = s.construcoes[id];
  const marco = proximoMarco(atual, MARCOS_VILA);
  if (marco === null) return null;
  const quantidade = marco - atual;
  const custo = custoN(CONSTRUCAO_POR_ID[id].custoBase, FATOR_CUSTO_CONSTRUCAO, atual, quantidade);
  return { quantidade, custo, podeComprar: custo <= s.ouro && !vilaParada(s) };
}

export function comprarAteMarco(estado: GameState, id: ConstrucaoId): GameState {
  const o = ofertaAteMarco(estado, id);
  return o?.podeComprar ? pagarConstrucao(estado, id, o) : estado;
}

/** Quantas unidades cabem em `ouro`, sem passar do que a pessoa tem. */
export function unidadesQueCabem(s: GameState, id: ConstrucaoId, ouro: number): number {
  return maxCompravel(CONSTRUCAO_POR_ID[id].custoBase, FATOR_CUSTO_CONSTRUCAO, s.construcoes[id], Math.min(ouro, s.ouro));
}

export function comprarUnidades(estado: GameState, id: ConstrucaoId, quantidade: number): GameState {
  if (quantidade < 1 || vilaParada(estado)) return estado;
  const custo = custoN(CONSTRUCAO_POR_ID[id].custoBase, FATOR_CUSTO_CONSTRUCAO, estado.construcoes[id], quantidade);
  return custo <= estado.ouro ? pagarConstrucao(estado, id, { quantidade, custo }) : estado;
}

function pagarConstrucao(estado: GameState, id: ConstrucaoId, o: Pick<Oferta, 'quantidade' | 'custo'>): GameState {
  const s = clonarEstado(estado);
  s.ouro = Math.max(0, s.ouro - o.custo);
  s.construcoes[id] += o.quantidade;
  s.estatisticas.construcoesCompradas[id] += o.quantidade;
  return s;
}

