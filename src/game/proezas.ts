// Proezas: desafios curtos e opcionais, uns a cada cinco andares novos, do 8 ao 100. Perder uma não tira nada.
import { BONUS_PROEZA, PROEZA_MONSTROS } from './config';
import { PROEZA_POR_ANDAR, PROEZAS, type FatoProeza, type ProezaDef } from './data/proezas';
import { ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import type { EventoJogo, GameState } from './types';

/** A proeza em jogo neste andar, ou null. Só em andar que a pessoa nunca passou: refazer o caminho continua rápido. */
export function proezaAtual(s: GameState): ProezaDef | null {
  if (s.tentativa || s.camaras.luta || s.desafio !== '' || s.andarAtual < s.estatisticas.andarMaxHistorico) return null;
  const p = PROEZA_POR_ANDAR.get(s.andarAtual);
  return p && !s.proeza.falhou && !s.proezasFeitas.includes(p.andar) ? p : null;
}

/** A próxima pela frente, para o Diário. */
export const proximaProeza = (s: GameState): ProezaDef | null => PROEZAS.find((p) => p.andar >= s.estatisticas.andarMaxHistorico && !s.proezasFeitas.includes(p.andar)) ?? null;

/** Dano do grupo por todas as que já saíram. */
export const multProezas = (s: GameState): number => 1 + BONUS_PROEZA * s.proezasFeitas.length;

/** Andar novo ou outra tentativa contra o chefe: a conta recomeça (rascunho mutável). */
export function prepararProeza(s: GameState, chefe: boolean): void {
  if (chefe || s.proeza.andar !== s.andarAtual) s.proeza = { andar: s.andarAtual, feito: 0, falhou: false };
}

function cumprir(s: GameState, p: ProezaDef, eventos: EventoJogo[]): void {
  s.proezasFeitas.push(p.andar);
  const ouro = ouroInimigo(s, p.andar, false) * PROEZA_MONSTROS;
  ganharOuro(s, ouro);
  eventos.push({ tipo: 'proeza', andar: p.andar, ouro });
}

/** Algo que a proeza do andar pode estar contando (rascunho mutável). `valor`: o total, quando não se conta de um em um. */
export function anotarProeza(s: GameState, fato: FatoProeza, eventos: EventoJogo[], valor?: number): void {
  const p = proezaAtual(s);
  if (!p || p.conta !== fato) return;
  if (fato === 'golpe') {
    s.proeza.falhou = true;
    eventos.push({ tipo: 'proezaPerdida' });
    return;
  }
  s.proeza.feito = valor === undefined ? s.proeza.feito + 1 : Math.max(s.proeza.feito, valor);
  if (s.proeza.feito >= p.alvo) cumprir(s, p, eventos);
}

/** O chefe caiu: confere as que só se decidem no fim. Chamar antes de subir de andar. */
export function proezaDoChefe(s: GameState, eventos: EventoJogo[]): void {
  const p = proezaAtual(s);
  if (p?.conta === 'golpe' || (p?.conta === 'tempo' && (s.combate.chefeTempoRestante ?? 0) >= p.alvo)) cumprir(s, p, eventos);
}
