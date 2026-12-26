// A mercadora que visita a Vila: uma peça à vista, uma troca de Épicas e uma chave das câmaras por visita.
import { calcularOuroPorSegundo } from './acampamento';
import {
  ANDAR_MERCADOR,
  CHAMADA_POR_ANDAR,
  CHANCE_LENDARIA_MERCADOR,
  CHANCE_LENDARIA_TROCA,
  CHAVE_POR_ANDAR,
  DOBRAS_MAX,
  EPICAS_NA_TROCA,
  MARGEM_CHAVE,
  INTERVALO_CHEFE,
  MARGEM_PECA_MERCADOR,
  MERCADOR_VOLTA_MAX_H,
  MERCADOR_VOLTA_MIN_H,
  PRECO_PECA_MERCADOR,
  PRECO_RELIQUIA,
  SEGUNDOS_PRECO_CHAVE,
  TEMPO_ENTRE_MONSTROS_S,
  TENTATIVAS_PECA_UTIL,
  TROCA_PECA_POR_ANDAR,
  VOLTA_DEPOIS_DE_CHAMAR_S,
} from './config';
import { fragmentosDaCamara, nivelMaximo } from './camaras';
import { temClasse } from './classes';
import { clonarEstado } from './estado';
import { melhoraAlguem } from './equipar';
import { calcularDPS } from './herois';
import { efeitoItem, fragmentosDoItem, gerarItem, receberItem, type Rng } from './itens';
import { hpMonstro, ouroInimigo } from './monstros';
import { acharReliquia, doLugar, faltamEm } from './reliquias';
import { guardarTimbre } from './timbres';
import type { EventoJogo, GameState, Item, ReliquiaId, Slot } from './types';

const recorde = (s: GameState) => Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);

export function mercadorConhecido(s: GameState): boolean {
  return recorde(s) >= ANDAR_MERCADOR;
}

const TIPOS: Slot[] = ['arma', 'armadura', 'amuleto'];

/** A peça à vista sempre melhora alguém do grupo, do tipo encomendado se houver um (rascunho mutável). */
function escolherPeca(s: GameState, tipo: Slot | '', rng: Rng): Item {
  const raridade = rng() < CHANCE_LENDARIA_MERCADOR ? 'lendario' : 'epico';
  for (let i = 0; i < TENTATIVAS_PECA_UTIL; i++) {
    const item = gerarItem(s, recorde(s), false, rng, raridade, tipo || undefined);
    if (melhoraAlguem(s, item)) return item;
  }
  // grupo muito bem vestido: ela procura mais fundo, até um pouco acima do recorde
  const tipos = tipo ? [tipo] : TIPOS;
  for (let acima = 0; acima <= 50; acima += 5)
    for (const r of ['epico', 'lendario'] as const)
      for (const t of tipos) {
        const item = gerarItem(s, recorde(s) + acima, false, rng, r, t);
        if (melhoraAlguem(s, item)) return item;
      }
  return gerarItem(s, recorde(s), false, rng, 'lendario', tipo || undefined);
}

/** Monta a banca de uma visita nova (rascunho mutável). */
export function chegarMercador(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const m = s.mercador;
  const peca = escolherPeca(s, m.encomenda, rng);
  m.visitas++;
  m.visita = { peca, pecaVendida: false, trocaFeita: false, chaveVendida: false, reserva: escolherPeca(s, '', rng), reservaVendida: false, reliquiaVendida: false, vista: false, trocas: 0 };
  m.volta = (MERCADOR_VOLTA_MIN_H + rng() * (MERCADOR_VOLTA_MAX_H - MERCADOR_VOLTA_MIN_H)) * 3600;
  eventos.push({ tipo: 'mercadorChegou' });
}

/** Passa o tempo até a próxima visita, com o jogo aberto ou fechado (rascunho mutável). Quem está na Vila fica até a visita seguinte. */
export function passarMercador(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  if (!(dt > 0) || !mercadorConhecido(s)) return;
  s.mercador.volta -= dt;
  if (s.mercador.volta > 0) return;
  s.mercador.chamadas = 0;
  // depois de uma ausência longa só a última visita importa
  chegarMercador(s, rng, eventos);
}

const dobrado = (porAndar: number, s: GameState, vezes: number): number => Math.ceil(porAndar * recorde(s)) * 2 ** Math.min(DOBRAS_MAX, vezes);

/** O que ela cobra para vir agora. */
export const precoDaChamada = (s: GameState): number => dobrado(CHAMADA_POR_ANDAR, s, s.mercador.chamadas);

/** O que ela cobra para mostrar outra peça. */
export const precoDaTroca = (s: GameState): number => dobrado(TROCA_PECA_POR_ANDAR, s, s.mercador.visita?.trocas ?? 0);

/** Ela vem na hora, com a banca inteira nova. A visita normal continua marcada. */
export function chamarMercador(estado: GameState, rng: Rng = Math.random): Venda {
  const preco = precoDaChamada(estado);
  if (!mercadorConhecido(estado) || estado.fragmentos < preco) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [];
  s.fragmentos -= preco;
  s.mercador.chamadas++;
  const { volta } = s.mercador;
  chegarMercador(s, rng, eventos);
  s.mercador.volta = Math.max(VOLTA_DEPOIS_DE_CHAMAR_S, volta);
  return { estado: s, eventos, item: null };
}

/** Outra peça no lugar da que está à vista. */
export function trocarPecaDaBanca(estado: GameState, rng: Rng = Math.random): Venda {
  const preco = precoDaTroca(estado);
  if (!estado.mercador.visita || estado.mercador.visita.pecaVendida || estado.fragmentos < preco) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  s.fragmentos -= preco;
  s.mercador.visita!.trocas++;
  s.mercador.visita!.peca = escolherPeca(s, s.mercador.encomenda, rng);
  return { estado: s, eventos: [{ tipo: 'mercadorVendeu' }], item: null };
}

/** O tipo que ela procura para a próxima visita. Vale até a pessoa mudar. */
export function encomendar(estado: GameState, tipo: Slot | ''): GameState {
  if (estado.mercador.encomenda === tipo) return estado;
  const s = clonarEstado(estado);
  s.mercador.encomenda = tipo;
  return s;
}

/** Fragmentos pela peça à vista. Sempre mais do que ela devolve se for desmontada. */
export function precoDaPeca(s: GameState, peca: Item): number {
  const p = PRECO_PECA_MERCADOR[peca.raridade === 'lendario' ? 'lendario' : 'epico'];
  const base = Math.max(p.minimo, Math.round((p.porAndar * peca.andar) / 50) * 50);
  return Math.max(base, Math.ceil(fragmentosDoItem(s, peca) * MARGEM_PECA_MERCADOR));
}

/** Ouro da chave: alguns minutos do que o grupo ganha agora, lutando no andar mais alto desta subida. */
export function precoDaChave(s: GameState): number {
  const andar = s.andarMax % INTERVALO_CHEFE === 0 ? s.andarMax - 1 : s.andarMax;
  const dps = calcularDPS(s);
  const luta = dps > 0 ? ouroInimigo(s, andar, false) / (hpMonstro(andar) / dps + TEMPO_ENTRE_MONSTROS_S) : 0;
  return Math.max(1, Math.ceil((calcularOuroPorSegundo(s) + luta) * SEGUNDOS_PRECO_CHAVE));
}

/** A mesma chave, em fragmentos. Sempre mais do que uma câmara devolve. */
export function precoDaChaveEmFragmentos(s: GameState): number {
  const devolve = Math.max(...TIPOS.map((t) => fragmentosDaCamara(s, nivelMaximo(s, t))));
  return Math.max(CHAVE_POR_ANDAR * recorde(s), Math.ceil(devolve * MARGEM_CHAVE));
}

/** As Épicas que ela levaria: as mais fracas da mochila, sem contar as já melhoradas. */
export function epicasParaTroca(s: GameState): Item[] {
  return s.inventario
    .filter((i) => i.raridade === 'epico' && i.melhoria === 0)
    .sort((a, b) => efeitoItem(a) - efeitoItem(b))
    .slice(0, EPICAS_NA_TROCA);
}

export interface Venda {
  estado: GameState;
  eventos: EventoJogo[];
  item: Item | null; // o que entrou na mochila
}

/** A peça a mais que ela guarda para a sócia. Só aparece com a Kira Negociante. */
export function pecaReservada(s: GameState): Item | null {
  const v = s.mercador.visita;
  return v && !v.reservaVendida && temClasse(s, 'negociante') ? v.reserva : null;
}

export function comprarPeca(estado: GameState, reservada = false): Venda {
  const v = estado.mercador.visita;
  const peca = reservada ? pecaReservada(estado) : v && !v.pecaVendida ? v.peca : null;
  if (!peca || estado.fragmentos < precoDaPeca(estado, peca)) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [{ tipo: 'mercadorVendeu' }];
  s.fragmentos -= precoDaPeca(estado, peca);
  s.mercador.visita![reservada ? 'reservaVendida' : 'pecaVendida'] = true;
  s.estatisticas.comprasMercador++;
  const item = { ...peca, novo: true };
  receberItem(s, item, eventos, true);
  return { estado: s, eventos, item };
}

/** A relíquia que ela trouxe: uma por visita, sempre a próxima que falta. */
export function reliquiaNaBanca(s: GameState): ReliquiaId | null {
  const v = s.mercador.visita;
  return v && !v.reliquiaVendida ? (faltamEm(s, 'mercadora')[0] ?? null) : null;
}

export const precoDaReliquia = (s: GameState): number => PRECO_RELIQUIA * (1 + doLugar('mercadora').length - faltamEm(s, 'mercadora').length);

export function comprarReliquia(estado: GameState): Venda {
  const id = reliquiaNaBanca(estado);
  const preco = precoDaReliquia(estado);
  if (!id || estado.fragmentos < preco) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [{ tipo: 'mercadorVendeu' }];
  s.fragmentos -= preco;
  s.mercador.visita!.reliquiaVendida = true;
  s.estatisticas.comprasMercador++;
  acharReliquia(s, id, eventos);
  return { estado: s, eventos, item: null };
}

export function trocarEpicas(estado: GameState, slot: Slot, rng: Rng = Math.random): Venda {
  const v = estado.mercador.visita;
  const levadas = epicasParaTroca(estado);
  if (!v || v.trocaFeita || levadas.length < EPICAS_NA_TROCA) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [{ tipo: 'mercadorVendeu' }];
  s.inventario = s.inventario.filter((i) => !levadas.some((l) => l.id === i.id));
  for (const i of levadas) guardarTimbre(s, i);
  s.mercador.visita!.trocaFeita = true;
  s.estatisticas.comprasMercador++;
  const item = gerarItem(s, recorde(s), false, rng, rng() < CHANCE_LENDARIA_TROCA ? 'lendario' : 'epico', slot);
  receberItem(s, item, eventos, true);
  return { estado: s, eventos, item };
}

export function comprarChave(estado: GameState, emFragmentos = false): Venda {
  const v = estado.mercador.visita;
  const preco = emFragmentos ? precoDaChaveEmFragmentos(estado) : precoDaChave(estado);
  const moeda = emFragmentos ? 'fragmentos' : 'ouro';
  if (!v || v.chaveVendida || estado[moeda] < preco) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  s[moeda] -= preco;
  s.camaras.chaves++;
  s.mercador.visita!.chaveVendida = true;
  s.estatisticas.comprasMercador++;
  return { estado: s, eventos: [{ tipo: 'mercadorVendeu' }, { tipo: 'chave' }], item: null };
}

/** A pessoa abriu a banca: a bolinha da Vila some. */
export function verMercador(estado: GameState): GameState {
  if (!estado.mercador.visita || estado.mercador.visita.vista) return estado;
  const s = clonarEstado(estado);
  s.mercador.visita!.vista = true;
  return s;
}
