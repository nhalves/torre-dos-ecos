// O que o grupo tem para contar quando a pessoa volta.
import { VOLTA_COM_JANELA_S } from './config';
import { AUSENCIAS, type AusenciaDef } from './data/ausencias';
import { VOZES } from './data/regente';
import { finalVisto } from './desafios';
import { minutoGuardado } from './reflexos';
import { emExpedicao } from './expedicoes';
import { temaDoAndar } from './monstros';
import { velocidadeViagem } from './vila';
import type { GameState, HeroiId } from './types';

/** Quem já voltou conta pessoalmente: recado é só de quem continua na estrada. */
function aindaLonge(s: GameState, id: HeroiId, segundos: number): boolean {
  return s.expedicoes.some((e) => e.heroi === id && e.resta > segundos * velocidadeViagem(s));
}

function cabe(s: GameState, a: AusenciaDef, segundos: number): boolean {
  const naTorre = (id: HeroiId) => s.herois[id].nivel > 0 && !emExpedicao(s, id);
  if (a.minuto && !minutoGuardado(s)) return false;
  if (a.comVoz && VOZES.findIndex((v) => v.heroi === a.quem) >= s.vozes) return false;
  if (a.final !== undefined && a.final !== finalVisto(s)) return false;
  if (a.regiao !== undefined && a.regiao !== temaDoAndar(s.andarAtual).indice) return false;
  if (segundos < (a.horasMin ?? 0) * 3600) return false;
  if (a.quem !== 'regente' && (a.viajando ? !aindaLonge(s, a.quem, segundos) : !naTorre(a.quem))) return false;
  return !a.com || naTorre(a.com);
}

export function quantasHistorias(segundos: number): number {
  if (segundos < VOLTA_COM_JANELA_S) return 0;
  return segundos < 2 * 3600 ? 1 : segundos < 8 * 3600 ? 2 : 3;
}

/** Sorteia o que contar: primeiro o que ainda não foi contado, e nunca duas do mesmo herói. */
export function sortearHistorias(s: GameState, segundos: number, rng: () => number): string[] {
  const possiveis = AUSENCIAS.filter((a) => cabe(s, a, segundos))
    .map((a) => ({ a, ordem: rng() + (s.historias.includes(a.id) ? 1 : 0) }))
    .sort((x, y) => x.ordem - y.ordem);
  const r: AusenciaDef[] = [];
  for (const { a } of possiveis) {
    if (r.length >= quantasHistorias(segundos)) break;
    if (!r.some((x) => x.quem === a.quem)) r.push(a);
  }
  return r.map((a) => a.id);
}
