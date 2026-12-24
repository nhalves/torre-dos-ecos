// A mercadora que visita a Vila: uma peça à vista, uma troca de Épicas e uma chave das câmaras por visita.
import { calcularOuroPorSegundo } from './acampamento';
import {
  ANDAR_MERCADOR,
  CHANCE_LENDARIA_MERCADOR,
  CHANCE_LENDARIA_TROCA,
  EPICAS_NA_TROCA,
  INTERVALO_CHEFE,
  MARGEM_PECA_MERCADOR,
  MERCADOR_VOLTA_MAX_H,
  MERCADOR_VOLTA_MIN_H,
  PRECO_PECA_MERCADOR,
  PRECO_RELIQUIA,
  SEGUNDOS_PRECO_CHAVE,
  TEMPO_ENTRE_MONSTROS_S,
} from './config';
import { temClasse } from './classes';
import { clonarEstado } from './estado';
import { calcularDPS } from './herois';
import { efeitoItem, fragmentosDoItem, gerarItem, receberItem, type Rng } from './itens';
import { hpMonstro, ouroInimigo } from './monstros';
import { acharReliquia, doLugar, faltamEm } from './reliquias';
import type { EventoJogo, GameState, Item, ReliquiaId, Slot } from './types';

const recorde = (s: GameState) => Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);

export function mercadorConhecido(s: GameState): boolean {
  return recorde(s) >= ANDAR_MERCADOR;
}

/** Monta a banca de uma visita nova (rascunho mutável). */
export function chegarMercador(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const m = s.mercador;
  const sortear = () => gerarItem(s, recorde(s), false, rng, rng() < CHANCE_LENDARIA_MERCADOR ? 'lendario' : 'epico');
  const peca = sortear();
  m.visitas++;
  m.visita = { peca, pecaVendida: false, trocaFeita: false, chaveVendida: false, reserva: sortear(), reservaVendida: false, reliquiaVendida: false, vista: false };
  m.volta = (MERCADOR_VOLTA_MIN_H + rng() * (MERCADOR_VOLTA_MAX_H - MERCADOR_VOLTA_MIN_H)) * 3600;
  eventos.push({ tipo: 'mercadorChegou' });
}

/** Passa o tempo até a próxima visita, com o jogo aberto ou fechado (rascunho mutável). Quem está na Vila fica até a visita seguinte. */
export function passarMercador(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  if (!(dt > 0) || !mercadorConhecido(s)) return;
  s.mercador.volta -= dt;
  if (s.mercador.volta > 0) return;
  // depois de uma ausência longa só a última visita importa
  chegarMercador(s, rng, eventos);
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
  s.mercador.visita!.trocaFeita = true;
  s.estatisticas.comprasMercador++;
  const item = gerarItem(s, recorde(s), false, rng, rng() < CHANCE_LENDARIA_TROCA ? 'lendario' : 'epico', slot);
  receberItem(s, item, eventos, true);
  return { estado: s, eventos, item };
}

export function comprarChave(estado: GameState): Venda {
  const v = estado.mercador.visita;
  const preco = precoDaChave(estado);
  if (!v || v.chaveVendida || estado.ouro < preco) return { estado, eventos: [], item: null };
  const s = clonarEstado(estado);
  s.ouro -= preco;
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
