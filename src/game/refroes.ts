// Refrões: cartas que mudam as regras de uma subida e somem no próximo Sino.
import {
  ANDARES_REFRAO_ESTREIA,
  FRACAO_QUINTO_REFRAO,
  FRACOES_REFRAO,
  MONSTROS_POR_ANDAR,
  PREMIO_FALATORIO_MONSTROS,
  PESO_ESTILO_COMECADO,
  RECORDE_MINIMO_REFRAO,
  REFRAO_CAIXINHA_OURO,
  REFRAO_DOURADO_CHANCE,
  REFRAO_DOURADO_CHEIO,
  REFRAO_DOURADO_OURO,
  REFRAO_MONSTROS_POR_ANDAR,
  REFRAO_PRECO_OURO,
  REFRAO_SUBIDA_MAX,
  REFRAO_SUBIDA_POR_ANDAR,
  REFRAO_LEILAO_MAX,
  REFRAO_LEILAO_MULT,
  REFROES_PARA_DESPERTAR,
  REFROES_PARA_DOMINAR,
  RELIQUIA_SAPATO_MONSTROS,
  TAREFA_ECOS_POR_CARTA,
  TAREFA_META,
  SEMANA_DOURADO,
  SEMANA_MONSTROS,
} from './config';
import { temCostume } from './costumes';
import { temCondicao } from './condicoes';
import { ESTILOS, REFRAO_POR_ID, REFROES } from './data/refroes';
import { RELIQUIA_POR_ID } from './data/reliquias';
import { clonarEstado, refroesIniciais } from './estado';
import { refroesDaTentativa } from './semana';
import { naPorta } from './portas';
import { sorteioDe } from './sorteio';
import { andarDoSapato, chanceDoVagalume } from './reliquias';
import { multEmbalo } from './teatro';
import type { EstiloId, EventoJogo, GameState, RefraoId } from './types';

type Rng = () => number;

const MESA_DA_ESTREIA: readonly RefraoId[] = ['unissono', 'chuva', 'doisTempos'];

export const temRefrao = (s: GameState, id: RefraoId): boolean => s.refroes.meus.includes(id);

export function quantosDoEstilo(s: GameState, estilo: EstiloId): number {
  return s.refroes.meus.filter((id) => REFRAO_POR_ID[id].estilo === estilo).length;
}

/** O grupo leva uma relíquia deste estilo. */
export const reliquiaDoEstilo = (s: GameState, estilo: EstiloId): boolean => s.reliquias.usando.some((id) => RELIQUIA_POR_ID[id].estilo === estilo);

/** Cartas do estilo, e mais uma se há relíquia dele na mochila. Sem carta nenhuma, a relíquia sozinha não conta. */
export function forcaDoEstilo(s: GameState, estilo: EstiloId): number {
  const cartas = quantosDoEstilo(s, estilo);
  return cartas > 0 && reliquiaDoEstilo(s, estilo) ? cartas + 1 : cartas;
}

/** Com duas do mesmo estilo acorda o efeito maior dele. */
export const despertou = (s: GameState, estilo: EstiloId): boolean => forcaDoEstilo(s, estilo) >= REFROES_PARA_DESPERTAR;

/** Com quatro, a subida é dele. */
export const domina = (s: GameState, estilo: EstiloId): boolean => forcaDoEstilo(s, estilo) >= REFROES_PARA_DOMINAR;

/** O estilo desperto mais adiantado, que sempre tem uma carta na mesa, ou null. */
function estiloDaSubida(s: GameState): EstiloId | null {
  const melhor = ESTILOS.map((e) => ({ id: e.id, n: forcaDoEstilo(s, e.id) })).reduce((a, b) => (b.n > a.n ? b : a));
  return melhor.n >= REFROES_PARA_DESPERTAR ? melhor.id : null;
}

// ---------- Quando chegam ----------

/** Andares desta subida que trazem uma escolha. */
export function andaresDosRefroes(s: GameState): number[] {
  if (s.tentativa) return refroesDaTentativa(s);
  if (s.refroes.estreia) return ANDARES_REFRAO_ESTREIA;
  const base = Math.max(RECORDE_MINIMO_REFRAO, s.refroes.recorde);
  const fracoes = s.metal.compras.refrao > 0 ? [...FRACOES_REFRAO, FRACAO_QUINTO_REFRAO].sort((a, b) => a - b) : FRACOES_REFRAO;
  return fracoes.map((f) => Math.max(2, Math.round(base * f)));
}

/** Escolhas que os andares já alcançados liberaram e ainda não foram feitas, contando a que está na mesa. */
export function escolhasPendentes(s: GameState): number {
  return Math.max(0, andaresDosRefroes(s).filter((a) => s.andarMax >= a).length + s.portas.refroes - s.refroes.meus.length);
}

/** Andar da próxima escolha, ou null se todas já foram liberadas. */
export function proximoRefrao(s: GameState): number | null {
  return andaresDosRefroes(s).find((a) => a > s.andarMax) ?? null;
}

/** O jogador já passou pelo primeiro refrão da vida: o botão fica à vista. */
export function refroesConhecidos(s: GameState): boolean {
  return s.refroes.conhecidos.length > 0 || escolhasPendentes(s) > 0;
}

// ---------- Sorteio e escolha ----------

/** Cartas que ainda podem sair. O Eco fiel precisa de um eco. */
function disponiveis(s: GameState, fora: RefraoId[] = []): RefraoId[] {
  const semEco = s.ecoAnterior.dps <= 0 || s.desafio !== '';
  const semSolos = s.desafio === 'silencio';
  return REFROES.filter((r) => !temRefrao(s, r.id) && !fora.includes(r.id) && !(r.id === 'ecoFiel' && semEco) && !(semSolos && (r.estilo === 'solo' || r.id === 'contratempo'))).map((r) => r.id);
}

/**
 * Três cartas de pelo menos dois estilos. Estilo já começado nesta subida sai mais,
 * a escolha automática sempre encontra uma do estilo preferido, e quem já despertou um estilo sempre pode seguir nele.
 */
export function sortearOferta(s: GameState, rng: Rng, fora: RefraoId[] = []): RefraoId[] {
  // a primeira mesa da vida é sempre a mesma: três cartas que se entendem sem saber mais nada do jogo
  if (s.refroes.estreia && s.refroes.conhecidos.length === 0 && !s.tentativa && s.refroes.sozinho === '' && fora.length === 0) return [...MESA_DA_ESTREIA];
  // na torre da semana as cartas são as mesmas para todo mundo que escolheu igual até aqui
  if (s.tentativa) rng = sorteioDe(`refroes-${s.tentativa.semana}-${s.refroes.meus.join('-')}-${fora.length}`);
  const r: RefraoId[] = [];
  const estilo = (id: RefraoId) => REFRAO_POR_ID[id].estilo;
  while (r.length < 3) {
    let bolo = disponiveis(s, [...fora, ...r]);
    const certo = s.refroes.sozinho || estiloDaSubida(s);
    if (r.length === 0 && certo && bolo.some((id) => estilo(id) === certo)) bolo = bolo.filter((id) => estilo(id) === certo);
    if (r.length === 2 && estilo(r[0]) === estilo(r[1])) bolo = bolo.filter((id) => estilo(id) !== estilo(r[0]));
    if (bolo.length === 0) break;
    const peso = (id: RefraoId) => (quantosDoEstilo(s, estilo(id)) > 0 ? PESO_ESTILO_COMECADO : 1);
    let sorte = rng() * bolo.reduce((t, id) => t + peso(id), 0);
    r.push(bolo.find((id) => (sorte -= peso(id)) < 0) ?? bolo[bolo.length - 1]);
  }
  return r;
}

/** Põe as três cartas na mesa quando um andar libera uma escolha (rascunho mutável). */
export function prepararOferta(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const { refroes } = s;
  for (let i = 0; i < 10 && escolhasPendentes(s) > 0; i++) {
    if (refroes.oferta.length === 0) {
      refroes.oferta = sortearOferta(s, rng);
      if (refroes.oferta.length === 0) return;
      eventos.push({ tipo: 'refraoChegou', sozinho: refroes.sozinho !== '' });
    }
    if (refroes.sozinho === '') return;
    aprender(s, preferida(s), eventos);
  }
}

/** A carta que o jogo pega sozinho: do estilo marcado ou, se não veio, do estilo mais adiantado. */
function preferida(s: GameState): RefraoId {
  const { oferta, sozinho } = s.refroes;
  const nota = (id: RefraoId) => (REFRAO_POR_ID[id].estilo === sozinho ? 100 : quantosDoEstilo(s, REFRAO_POR_ID[id].estilo));
  return [...oferta].sort((a, b) => nota(b) - nota(a))[0];
}

function aprender(s: GameState, id: RefraoId, eventos: EventoJogo[]): void {
  const { refroes } = s;
  const { estilo } = REFRAO_POR_ID[id];
  const antes = despertou(s, estilo);
  const dominava = domina(s, estilo);
  refroes.meus.push(id);
  refroes.oferta = [];
  if (!refroes.conhecidos.includes(id)) refroes.conhecidos.push(id);
  eventos.push({ tipo: 'refrao', id });
  if (!dominava && domina(s, estilo)) eventos.push({ tipo: 'dominou', id: estilo });
  if (antes || !despertou(s, estilo)) return;
  if (!refroes.despertos.includes(estilo)) refroes.despertos.push(estilo);
  eventos.push({ tipo: 'despertou', id: estilo });
}

export function escolherRefrao(estado: GameState, id: RefraoId, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!estado.refroes.oferta.includes(id) || escolhasPendentes(estado) === 0) return { estado, eventos };
  const s = clonarEstado(estado);
  aprender(s, id, eventos);
  prepararOferta(s, rng, eventos);
  return { estado: s, eventos };
}

/** Outras três cartas no lugar das que estão na mesa, uma vez por subida. */
export function trocarOferta(estado: GameState, rng: Rng = Math.random): GameState {
  if (estado.refroes.trocou || estado.refroes.oferta.length === 0) return estado;
  const s = clonarEstado(estado);
  s.refroes.oferta = sortearOferta(s, rng, estado.refroes.oferta);
  s.refroes.trocou = true;
  return s;
}

export function escolherSozinho(estado: GameState, estilo: EstiloId | '', rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  const s = clonarEstado(estado);
  s.refroes.sozinho = estilo === '' || ESTILOS.some((e) => e.id === estilo) ? estilo : '';
  prepararOferta(s, rng, eventos);
  return { estado: s, eventos };
}

/** O Sino leva os refrões da subida; o que a pessoa já conheceu fica (rascunho mutável). */
export function recomecarRefroes(s: GameState): void {
  const { sozinho, conhecidos, despertos } = s.refroes;
  s.refroes = { ...refroesIniciais(), recorde: s.metal.recorde, estreia: false, sozinho, conhecidos, despertos };
}

// ---------- A tarefa de cada estilo ----------

/** Quanto da tarefa deste estilo já foi feito na subida (0 a 1). */
export function tarefaFeita(s: GameState, estilo: EstiloId): number {
  return Math.min(1, contaDaTarefa(s, estilo) / TAREFA_META[estilo]);
}

/** O número que aparece ao lado da meta. */
export function contaDaTarefa(s: GameState, estilo: EstiloId): number {
  const { solos, sossego, dourados } = s.refroes;
  return Math.max(0, { compasso: s.acertosNaSubida, solo: solos, coro: sossego, feira: dourados }[estilo]);
}

/** Ecos a mais (0,5 = 50%) que este estilo dá com a tarefa inteira feita. Só os despertos contam. */
export const ecosDoEstilo = (s: GameState, estilo: EstiloId): number => (despertou(s, estilo) ? TAREFA_ECOS_POR_CARTA * Math.min(REFROES_PARA_DOMINAR, quantosDoEstilo(s, estilo)) : 0);

/** Ecos a mais no Sino pelas cartas da subida, conforme o que já foi feito de cada tarefa. */
export const ecosDasTarefas = (s: GameState): number => ESTILOS.reduce((t, e) => t + ecosDoEstilo(s, e.id) * tarefaFeita(s, e.id), 0);

// ---------- O que mudam na conta ----------

export const monstrosPorAndar = (s: GameState): number => Math.ceil(multEmbalo(s) * (naPorta(s, 'torta') ? 2 : 1) * (andarDoSapato(s) ? RELIQUIA_SAPATO_MONSTROS : temRefrao(s, 'doisDegraus') ? REFRAO_MONSTROS_POR_ANDAR : temCondicao(s, 'degraus') ? SEMANA_MONSTROS : temCostume(s, 'falatorio') ? PREMIO_FALATORIO_MONSTROS : MONSTROS_POR_ANDAR));

export function chanceDourado(s: GameState): number {
  return (temRefrao(s, 'chuva') ? REFRAO_DOURADO_CHANCE : 0) + (despertou(s, 'feira') ? REFRAO_DOURADO_CHEIO : 0) + (temCondicao(s, 'feira') ? SEMANA_DOURADO : 0) + chanceDoVagalume(s);
}

/** Leilão: quantas vezes o ouro vale, conforme os chefes vencidos. */
export const multLeilao = (s: GameState): number => (domina(s, 'feira') ? REFRAO_LEILAO_MULT ** Math.min(REFRAO_LEILAO_MAX, s.refroes.leilao) : 1);

export function multOuroRefroes(s: GameState, chefe: boolean): number {
  if (chefe) return multLeilao(s) * (temRefrao(s, 'caixinha') ? REFRAO_CAIXINHA_OURO : 1);
  return multLeilao(s) * (s.combate.dourado ? REFRAO_DOURADO_OURO : 1) * (temRefrao(s, 'precoAlto') ? REFRAO_PRECO_OURO : 1);
}

export function multSemPausa(s: GameState): number {
  return temRefrao(s, 'semPausa') ? 1 + Math.min(REFRAO_SUBIDA_MAX, REFRAO_SUBIDA_POR_ANDAR * s.refroes.andares) : 1;
}
