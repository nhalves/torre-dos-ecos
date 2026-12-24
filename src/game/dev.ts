// Ferramentas do painel dev (escondido: 7 toques na versão, em Configurações).
import { sairDaCamara } from './camaras';
import { iniciarInimigo } from './combate';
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

export function devMercador(estado: GameState, rng: Rng): GameState {
  const s = clonarEstado(estado);
  chegarMercador(s, rng, []);
  return s;
}

export function devItem(estado: GameState, rng: Rng, raridade?: Raridade): GameState {
  const s = clonarEstado(estado);
  receberItem(s, gerarItem(s, s.andarMax, true, rng, raridade), []);
  return s;
}
