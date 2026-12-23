import { COLECOES, MEMORIA_POR_ID, MEMORIAS, type MemoriaDef } from './data/memorias';
import { CENAS, type CenaDef } from './data/regente';
import { clonarEstado } from './estado';
import type { EventoJogo, GameState } from './types';

/** Memória que ainda brilha no andar em que o grupo está. */
export function memoriaAqui(s: GameState): MemoriaDef | null {
  return MEMORIAS.find((m) => m.andar === s.andarAtual && !s.memorias.includes(m.id)) ?? null;
}

export function achadasNaRegiao(s: GameState, regiao: number): number {
  return COLECOES[regiao]?.memorias.filter((m) => s.memorias.includes(m.id)).length ?? 0;
}

/** Região completa dá um bônus que nem o Sino apaga. */
export function regiaoCompleta(s: GameState, regiao: number): boolean {
  const c = COLECOES[regiao];
  return c !== undefined && achadasNaRegiao(s, regiao) === c.memorias.length;
}

/** Memória que ficou para trás e já dá para buscar nesta subida. */
export function memoriaPendente(s: GameState, regiao: number): MemoriaDef | null {
  return COLECOES[regiao]?.memorias.find((m) => m.andar <= s.andarMax && !s.memorias.includes(m.id)) ?? null;
}

export function recolherMemoria(estado: GameState): { estado: GameState; eventos: EventoJogo[] } {
  const m = memoriaAqui(estado);
  if (!m) return { estado, eventos: [] };
  const s = clonarEstado(estado);
  s.memorias.push(m.id);
  const regiao = COLECOES.findIndex((c) => c.memorias.includes(MEMORIA_POR_ID[m.id]));
  return { estado: s, eventos: [{ tipo: 'memoria', id: m.id, regiao, completou: regiaoCompleta(s, regiao) }] };
}

/** Próximo encontro com a Regente liberado por vencer o chefe deste andar. */
export function proximaCena(s: GameState, andarDoChefe: number): CenaDef | null {
  const c = CENAS.find((x) => !s.cenas.includes(x.id));
  return c && c.andar <= andarDoChefe ? c : null;
}
