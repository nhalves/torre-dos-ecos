import { sairDaCamara } from './camaras';
import { ANDAR_REFUNDIR } from './config';
import { finalVisto } from './desafios';
import { arvoreInicial, clonarEstado } from './estado';
import { receberNoRascunho } from './expedicoes';
import { bronzeAoRefundir } from './metal';
import { voltarAoPe } from './prestigio';
import type { EventoJogo, GameState } from './types';

export function podeRefundir(s: GameState): boolean {
  if (s.tentativa) return false;
  return finalVisto(s) && s.metal.recorde >= ANDAR_REFUNDIR;
}

/**
 * Troca todos os Ecos, a partitura e o eco do grupo por Bronze. Heróis promovidos, equipamentos,
 * memórias, desafios e coleções ficam. A subida seguinte começa do primeiro andar.
 */
export function refundir(estado: GameState, agora: number = Date.now(), eventos: EventoJogo[] = [], rng: () => number = Math.random): GameState {
  if (!podeRefundir(estado)) return estado;
  const bronze = bronzeAoRefundir(estado);
  const s = clonarEstado(sairDaCamara(estado));
  for (const e of [...s.expedicoes]) receberNoRascunho(s, e.destino, rng, eventos);
  s.metal.bronze += bronze;
  s.metal.total += bronze;
  s.metal.refundicoes++;
  s.ecos = 0;
  s.arvoreEcos = arvoreInicial();
  s.ecoAnterior = { dps: 0, andar: 0, herois: [] };
  s.desafio = '';
  // uma meta de andar feita lá em cima levaria horas para sair da lista
  s.missoes = s.missoes.filter((m) => m.tipo !== 'alcancarAndar');
  s.metal.recorde = 1;
  voltarAoPe(s, agora);
  eventos.push({ tipo: 'refundiu', bronze });
  return s;
}
