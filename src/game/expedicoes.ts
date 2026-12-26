// Heróis que saem da torre por algumas horas e voltam com fragmentos e lembranças.
import { ANDAR_CAMARAS, BONUS_LEMBRANCAS, EXPEDICAO_ANDAR, EXPEDICAO_BONUS_COMPLETO } from './config';
import { DESTINO_POR_ID, LEMBRANCAS, NOTICIAS, type LembrancaDef } from './data/viagens';
import { IDS_HEROIS } from './data/herois';
import { finalVisto } from './desafios';
import { clonarEstado } from './estado';
import { contarFeito, procurarReliquia } from './reliquias';
import { multFragmentos, velocidadeViagem } from './vila';
import type { DestinoId, EventoJogo, Expedicao, GameState, HeroiId } from './types';

type Rng = () => number;

export function emExpedicao(s: GameState, id: HeroiId): boolean {
  return s.expedicoes.some((e) => e.heroi === id);
}

export function expedicaoEm(s: GameState, destino: DestinoId): Expedicao | null {
  return s.expedicoes.find((e) => e.destino === destino) ?? null;
}

/** Precisa conhecer um pouco da torre e ter quem fique lutando. */
export function expedicoesLiberadas(s: GameState): boolean {
  return s.expedicoes.length > 0 || s.estatisticas.expedicoes > 0 || Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= EXPEDICAO_ANDAR;
}

export function podeViajar(s: GameState, id: HeroiId): boolean {
  if (s.herois[id].nivel <= 0 || emExpedicao(s, id)) return false;
  return IDS_HEROIS.some((outro) => outro !== id && s.herois[outro].nivel > 0 && !emExpedicao(s, outro));
}

export function enviarExpedicao(estado: GameState, destino: DestinoId, heroi: HeroiId): GameState {
  if (!expedicoesLiberadas(estado) || expedicaoEm(estado, destino) || !podeViajar(estado, heroi)) return estado;
  const s = clonarEstado(estado);
  s.expedicoes.push({ destino, heroi, resta: DESTINO_POR_ID[destino].horas * 3600 });
  return s;
}

/** Passa o tempo das viagens, com o jogo aberto ou fechado (rascunho mutável). */
export function passarExpedicoes(s: GameState, dt: number, eventos: EventoJogo[]): void {
  if (!(dt > 0)) return;
  const passou = dt * velocidadeViagem(s);
  for (const e of s.expedicoes) {
    if (e.resta <= 0) continue;
    e.resta = Math.max(0, e.resta - passou);
    if (e.resta <= 0) eventos.push({ tipo: 'expedicaoVoltou', heroi: e.heroi, destino: e.destino });
  }
}

export function proximaLembranca(s: GameState, id: HeroiId): LembrancaDef | null {
  return LEMBRANCAS.find((l) => l.heroi === id && !s.lembrancas.includes(l.id)) ?? null;
}

/** O que ele traz da próxima viagem: uma lembrança ou, com a história terminada, uma notícia. */
export function proximaDaViagem(s: GameState, id: HeroiId): LembrancaDef | null {
  return proximaLembranca(s, id) ?? (finalVisto(s) ? (NOTICIAS.find((l) => l.heroi === id && !s.lembrancas.includes(l.id)) ?? null) : null);
}

/** Herói com todas as lembranças luta melhor para sempre. */
export function multLembrancas(s: GameState, id: HeroiId): number {
  return proximaLembranca(s, id) ? 1 : 1 + BONUS_LEMBRANCAS;
}

/** Fragmentos de uma viagem inteira a este destino. */
export function fragmentosDaViagem(s: GameState, destino: DestinoId, id: HeroiId): number {
  const recorde = Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);
  const extra = proximaLembranca(s, id) ? 1 : 1 + EXPEDICAO_BONUS_COMPLETO;
  return Math.max(1, Math.round((5 + recorde / 3) * DESTINO_POR_ID[destino].fragmentos * extra * multFragmentos(s)));
}

/** A viagem mais longa também acha uma chave das câmaras, depois que elas abrem. */
export function trazChave(s: GameState, destino: DestinoId): boolean {
  return destino === 'vilas' && Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= ANDAR_CAMARAS;
}

/**
 * Recebe quem voltou. Quem é chamado antes da hora traz só a parte dos fragmentos
 * que já juntou, sem lembrança (rascunho mutável).
 */
export function receberNoRascunho(s: GameState, destino: DestinoId, rng: Rng, eventos: EventoJogo[]): void {
  const e = expedicaoEm(s, destino);
  if (!e) return;
  const def = DESTINO_POR_ID[destino];
  const feito = Math.min(1, Math.max(0, 1 - e.resta / (def.horas * 3600)));
  const fragmentos = Math.floor(fragmentosDaViagem(s, destino, e.heroi) * feito);
  s.expedicoes = s.expedicoes.filter((x) => x !== e);
  s.fragmentos += fragmentos;
  let lembranca: string | null = null;
  const chave = trazChave(s, destino) && e.resta <= 0;
  if (chave) s.camaras.chaves++;
  if (e.resta <= 0) {
    s.estatisticas.expedicoes++;
    const l = proximaDaViagem(s, e.heroi);
    if (l && rng() < def.chanceLembranca) {
      s.lembrancas.push(l.id);
      lembranca = l.id;
    }
  }
  eventos.push({ tipo: 'expedicaoRecebida', heroi: e.heroi, destino, fragmentos, lembranca, chave });
  if (e.resta > 0) return;
  contarFeito(s, 'mala', eventos);
  procurarReliquia(s, destino, rng, eventos);
}

export function receberExpedicao(estado: GameState, destino: DestinoId, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!expedicaoEm(estado, destino)) return { estado, eventos };
  const s = clonarEstado(estado);
  receberNoRascunho(s, destino, rng, eventos);
  return { estado: s, eventos };
}
