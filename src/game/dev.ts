// Ferramentas do painel dev (escondido: 7 toques na versão, em Configurações).
import { sairDaCamara } from './camaras';
import { iniciarInimigo } from './combate';
import { ANDAR_PROMOCAO, ANDAR_REFUNDIR, FRAGMENTOS_PROMOCAO } from './config';
import { CENAS, VOZES } from './data/regente';
import { IDS_HEROIS } from './data/herois';
import { RELIQUIAS } from './data/reliquias';
import { acharReliquia } from './reliquias';
import { LEMBRANCAS } from './data/viagens';
import { clonarEstado } from './estado';
import { gerarItem, receberItem, type Rng } from './itens';
import { chegarMercador } from './mercador';
import type { GameState, Raridade } from './types';

export function devOuro(estado: GameState, fator: number, minimo: number): GameState {
  const s = clonarEstado(estado);
  s.ouro = Math.max(s.ouro * fator, s.ouro + minimo);
  return s;
}

export function devAndar(estado: GameState, delta: number): GameState {
  const s = clonarEstado(sairDaCamara(estado));
  s.andarAtual = Math.max(1, s.andarAtual + delta);
  s.andarMax = Math.max(s.andarMax, s.andarAtual);
  s.estatisticas.andarMaxHistorico = Math.max(s.estatisticas.andarMaxHistorico, s.andarAtual);
  s.metal.recorde = Math.max(s.metal.recorde, s.andarAtual);
  s.monstrosNoAndar = 0;
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}

export function devEcos(estado: GameState, n: number): GameState {
  const s = clonarEstado(estado);
  s.ecos += n;
  return s;
}

/** História terminada, para abrir a fundição sem jogar até lá. */
export function devFinal(estado: GameState): GameState {
  const s = clonarEstado(estado);
  s.vozes = VOZES.length;
  s.cenas = [...new Set([...s.cenas, ...CENAS.map((c) => c.id), 'final'])];
  s.metal.recorde = Math.max(s.metal.recorde, ANDAR_REFUNDIR);
  return s;
}

export function devBronze(estado: GameState, n: number): GameState {
  const s = clonarEstado(estado);
  s.metal.bronze += n;
  s.metal.total += n;
  return s;
}

export function devFragmentos(estado: GameState, n: number): GameState {
  const s = clonarEstado(estado);
  s.fragmentos += n;
  return s;
}

export function devChaves(estado: GameState, n: number): GameState {
  const s = clonarEstado(estado);
  s.camaras.chaves += n;
  return s;
}

/** Tudo que as promoções pedem. */
export function devPromocoes(estado: GameState): GameState {
  const s = clonarEstado(estado);
  s.lembrancas = LEMBRANCAS.map((l) => l.id);
  s.fragmentos += FRAGMENTOS_PROMOCAO * 6;
  s.estatisticas.andarMaxHistorico = Math.max(s.estatisticas.andarMaxHistorico, ANDAR_PROMOCAO);
  for (const id of IDS_HEROIS) s.classes.trocou[id] = false;
  return s;
}

export function devMercador(estado: GameState, rng: Rng): GameState {
  const s = clonarEstado(estado);
  chegarMercador(s, rng, []);
  return s;
}

/** Todas as relíquias na estante. */
export function devReliquias(estado: GameState): GameState {
  const s = clonarEstado(estado);
  for (const r of RELIQUIAS) acharReliquia(s, r.id, []);
  return s;
}

export function devItem(estado: GameState, rng: Rng, raridade?: Raridade): GameState {
  const s = clonarEstado(estado);
  receberItem(s, gerarItem(s, s.andarMax, true, rng, raridade), []);
  return s;
}
