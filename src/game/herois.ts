import {
  DANO_MAXIMO,
  ARCANISTA_CHEFE,
  BATEDOR_CRITICO,
  BONUS_CARAVANA,
  BONUS_FURIA,
  BONUS_LIGA,
  BONUS_POR_CONQUISTA,
  BONUS_POR_VOZ,
  CAPELAO_DANO,
  CHANCE_CRITICO_BASE,
  DANO_TOQUE_BASE,
  DANO_TOQUE_FRACAO_DPS,
  ESTANDARTE_TEMPO_CHEFE,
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
  PORTA_PEDAGIO_PRECO,
  PORTA_POCO_TEMPO,
  PORTA_SELADA_TEMPO,
  PREMIO_PRESSA,
  PREMIO_TRES,
  REFRAO_PECHINCHA,
  RELIQUIA_DADO_CHANCE,
  RELIQUIA_DADO_MULT,
  RELIQUIA_MALA_DANO,
  TEMPO_CHEFE_S,
  TEMPO_DESAFIO_PRESSA,
  FREVO_RELOGIO_S,
} from './config';
import { multCanjas } from './canja';
import { naToada } from './toadas';
import { multAmigo } from './amigos';
import { marcosAtingidos, proximoMarco } from './acampamento';
import { multEstrada } from './costumes';
import { temClasse } from './classes';
import { temCondicao } from './condicoes';
import { custoN, maxCompravel, oferta, type Oferta } from './custos';
import { HEROI_POR_ID, HEROIS } from './data/herois';
import { foraDoDesafio } from './desafios';
import { clonarEstado } from './estado';
import { multDanoEquipamento, reforcoItens } from './itens';
import { multLembrancas } from './expedicoes';
import { multJanelas } from './manha';
import { regiaoCompleta } from './memorias';
import { naPorta, portaAtual } from './portas';
import { multSemPausa, temRefrao } from './refroes';
import { temReliquia } from './reliquias';
import { multEcos } from './multiplicadores';
import { multHorta } from './vila';
import { multProezas } from './proezas';
import type { GameState, HeroiId, ModoCompra } from './types';

/** NaN e negativo viram zero; o que não cabe em um número vale o teto. Zerar o que passou dele parava a luta de quem foi longe demais. */
function finito(n: number): number {
  return n > 0 ? Math.min(DANO_MAXIMO, n) : 0;
}

export function recrutado(s: GameState, id: HeroiId): boolean {
  return s.herois[id].nivel > 0;
}

/** Quem faz uma viagem curta luta nos intervalos. Quem está tocando em outra cidade, não. */
export function lutando(s: GameState, id: HeroiId): boolean {
  return recrutado(s, id) && !s.estrada.fora.includes(id);
}

/** Custo do próximo nível: custoBase × 1,07^nível. */
export function custoNivelHeroi(id: HeroiId, nivel: number): number {
  return HEROI_POR_ID[id].custoBase * FATOR_CUSTO_HEROI ** nivel;
}

/** Preço do primeiro nível, com o que muda o preço nesta subida. */
const precoBase = (s: GameState, id: HeroiId): number => HEROI_POR_ID[id].custoBase * (temRefrao(s, 'pechincha') ? REFRAO_PECHINCHA : 1) * (naPorta(s, 'pedagio') ? PORTA_PEDAGIO_PRECO : 1);

export function ofertaHeroi(s: GameState, id: HeroiId, modo: ModoCompra): Oferta {
  const nivel = s.herois[id].nivel;
  // recrutar compra sempre exatamente 1 nível
  const ateMarco = modo === 'marco' ? ofertaHeroiAteMarco(s, id) : null;
  if (ateMarco) return ateMarco;
  const m = nivel === 0 || modo === 'marco' ? 1 : modo;
  const o = oferta(m, precoBase(s, id), FATOR_CUSTO_HEROI, nivel, s.ouro);
  return foraDoDesafio(s, id) ? { ...o, podeComprar: false } : o;
}

/** O que falta para o herói dobrar o dano, tudo de uma vez (null para quem ainda não entrou ou já passou de todos os marcos). */
export function ofertaHeroiAteMarco(s: GameState, id: HeroiId): Oferta | null {
  const { nivel } = s.herois[id];
  const marco = nivel > 0 ? proximoMarco(nivel, MARCOS_HEROI) : null;
  if (marco === null) return null;
  const quantidade = marco - nivel;
  const custo = custoN(precoBase(s, id), FATOR_CUSTO_HEROI, nivel, quantidade);
  return { quantidade, custo, podeComprar: custo <= s.ouro && !foraDoDesafio(s, id) };
}

export function comprarNiveisHeroi(estado: GameState, id: HeroiId, modo: ModoCompra): GameState {
  const o = ofertaHeroi(estado, id, modo);
  return o.podeComprar ? pagarNiveis(estado, id, o) : estado;
}

export function comprarHeroiAteMarco(estado: GameState, id: HeroiId): GameState {
  const o = ofertaHeroiAteMarco(estado, id);
  return o?.podeComprar ? pagarNiveis(estado, id, o) : estado;
}

/** Quantos níveis cabem em `ouro`, sem passar do que a pessoa tem. */
export function niveisQueCabem(s: GameState, id: HeroiId, ouro: number): number {
  return maxCompravel(precoBase(s, id), FATOR_CUSTO_HEROI, s.herois[id].nivel, Math.min(ouro, s.ouro));
}

/** Quanto custam os próximos `quantidade` níveis. */
export const custoDeNiveis = (s: GameState, id: HeroiId, quantidade: number): number => custoN(precoBase(s, id), FATOR_CUSTO_HEROI, s.herois[id].nivel, quantidade);

export function comprarNiveis(estado: GameState, id: HeroiId, quantidade: number): GameState {
  if (quantidade < 1 || foraDoDesafio(estado, id)) return estado;
  const custo = custoN(precoBase(estado, id), FATOR_CUSTO_HEROI, estado.herois[id].nivel, quantidade);
  return custo <= estado.ouro ? pagarNiveis(estado, id, { quantidade, custo }) : estado;
}

function pagarNiveis(estado: GameState, id: HeroiId, o: Pick<Oferta, 'quantidade' | 'custo'>): GameState {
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
  return finito(HEROI_POR_ID[id].danoBase * h.nivel * MULT_MARCO_HEROI ** marcos * (s.desafio === 'maos' ? 1 : multDanoEquipamento(h, reforcoItens(s))) * multLembrancas(s, id));
}

export function chanceCritico(s: GameState): number {
  const chance = CHANCE_CRITICO_BASE + (recrutado(s, 'ravi') ? (temClasse(s, 'batedor') ? BATEDOR_CRITICO : PASSIVA_RAVI_CRITICO) : 0);
  return Math.min(1, chance * (temReliquia(s, 'dado') ? RELIQUIA_DADO_CHANCE : 1));
}

/** Quantas vezes o dano vale um crítico. */
export const multCritico = (s: GameState): number => (temReliquia(s, 'dado') ? RELIQUIA_DADO_MULT : MULT_CRITICO);

/** Multiplicador global de dano: Tomé, Ecos, Fúria, conquistas, memórias, Caravana, vozes e desafios. */
export function multDanoGlobal(s: GameState): number {
  const tome = recrutado(s, 'tome') ? 1 + (temClasse(s, 'capelao') ? CAPELAO_DANO : PASSIVA_TOME_DANO) : 1;
  const furia = 1 + BONUS_FURIA * s.arvoreEcos.furia;
  const conquistas = 1 + BONUS_POR_CONQUISTA * s.conquistas.length;
  const memorias = regiaoCompleta(s, 0) ? 1 + MEMORIA_BONUS_DANO : 1;
  const caravana = s.arvoreEcos.caravana > 0 ? 1 + BONUS_CARAVANA * s.expedicoes.filter((e) => e.resta > 0).length : 1;
  const vozes = 1 + BONUS_POR_VOZ * s.vozes;
  const praca = 1 + PREMIO_TRES * s.desafiosFeitos.tres;
  const liga = 1 + BONUS_LIGA * s.metal.compras.liga;
  const mala = temReliquia(s, 'mala') ? 1 + RELIQUIA_MALA_DANO * s.expedicoes.filter((e) => e.resta > 0).length : 1;
  return (s.tentativa?.forca ?? 1) * multHorta(s) * multCanjas(s) * multProezas(s) * multAmigo(s) * multEstrada(s) * multJanelas(s) * mala * liga * tome * multEcos(s) * furia * conquistas * memorias * caravana * vozes * praca;
}

const criticoMedio = (s: GameState): number => 1 + chanceCritico(s) * (multCritico(s) - 1);

/** DPS do grupo — ponto único. O crítico entra como valor esperado. */
export function calcularDPS(s: GameState, contraChefe = false): number {
  const danos = HEROIS.filter((h) => lutando(s, h.id)).map((h) => danoHeroi(s, h.id));
  let soma = danos.reduce((t, d) => t + d, 0);
  if (danos.length > 1 && temRefrao(s, 'maosTrocadas')) soma += Math.max(...danos) - Math.min(...danos);
  const crit = criticoMedio(s);
  const chefe = contraChefe && recrutado(s, 'lucia') ? 1 + (temClasse(s, 'arcanista') ? ARCANISTA_CHEFE : PASSIVA_LUCIA_CHEFE) : 1;
  return finito(soma * multDanoGlobal(s) * crit * chefe * multSemPausa(s));
}

/** Dano de um toque: 1 + 5% do DPS do grupo. */
export const danoToque = (s: GameState): number => finito(DANO_TOQUE_BASE + DANO_TOQUE_FRACAO_DPS * calcularDPS(s));

export function tempoChefe(s: GameState): number {
  const icaro = recrutado(s, 'icaro') ? (temClasse(s, 'estandarte') ? ESTANDARTE_TEMPO_CHEFE : PASSIVA_ICARO_TEMPO_CHEFE) : 0;
  const porta = portaAtual(s);
  const total = (TEMPO_CHEFE_S + icaro + (regiaoCompleta(s, 1) ? MEMORIA_BONUS_TEMPO_CHEFE : 0) + PREMIO_PRESSA * s.desafiosFeitos.pressa + (porta === 'poco' ? PORTA_POCO_TEMPO : 0) - (naToada(s, 'frevo') ? FREVO_RELOGIO_S : 0)) * (porta === 'selada' ? PORTA_SELADA_TEMPO : 1);
  return s.desafio === 'pressa' || temCondicao(s, 'pressa') ? total * TEMPO_DESAFIO_PRESSA : total;
}
