import { COLECOES, MEMORIA_POR_ID, MEMORIAS, type MemoriaDef } from './data/memorias';
import { ANDAR_CENA_SEM_FINAL, ANDAR_FIM_DAS_VOZES, ANDAR_REGENTE, INTERVALO_REGENTE } from './config';
import { CENAS, VOZES, type CenaDef, type VozDef } from './data/regente';
import { pautaAberta } from './pauta';
import { CENAS_DA_ESTRADA } from './data/cenas-estrada';
import { CENAS_DO_AVESSO, CENAS_DOS_CONCERTOS } from './data/minuto';
import { CENAS_DA_MANHA } from './data/manha';
import { CENAS_DO_TEATRO } from './data/teatro';
import { finalVisto } from './desafios';
import { clonarEstado } from './estado';
import type { EventoJogo, GameState } from './types';

/** Memória que o grupo já alcançou e ninguém pegou. Ela espera: não some quando o andar passa. */
export function memoriaAqui(s: GameState): MemoriaDef | null {
  if (s.tentativa) return null;
  return MEMORIAS.find((m) => m.andar <= s.andarAtual && !s.memorias.includes(m.id)) ?? null;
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
  if (s.tentativa) return null;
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

/** Todas as conversas, na ordem em que acontecem. */
export const CENA_POR_ID = Object.fromEntries([...CENAS, ...CENAS_DO_AVESSO, ...CENAS_DOS_CONCERTOS, ...CENAS_DA_ESTRADA, ...CENAS_DO_TEATRO, ...CENAS_DA_MANHA].map((c) => [c.id, c])) as Record<string, CenaDef>;

/** Próxima conversa liberada por vencer o chefe deste andar. As do Avesso esperam o final da Regente, e as dos concertos, os seis instrumentos. */
export function proximaCena(s: GameState, andarDoChefe: number): CenaDef | null {
  if (s.tentativa) return null;
  const falta = (x: CenaDef) => !s.cenas.includes(x.id);
  const c = CENAS.find(falta) ?? (finalVisto(s) ? (CENAS_DO_AVESSO.find(falta) ?? (pautaAberta(s) ? CENAS_DOS_CONCERTOS.find(falta) : undefined)) : undefined);
  if (c && c.andar <= andarDoChefe) return c;
  // as do teatro ocupam os vazios, uma por chefe que nunca tinha caído
  if (andarDoChefe < s.estatisticas.andarMaxHistorico) return null;
  // no Dia Seguinte, quem mora lá fala primeiro
  return [CENAS_DA_MANHA, CENAS_DO_TEATRO].map((l) => l.find(falta)).find((x) => x && x.andar <= andarDoChefe && (x.andar < ANDAR_CENA_SEM_FINAL || finalVisto(s))) ?? null;
}

/** Voz que a Regente devolve por ser vencida neste andar. Cada andar dela vale uma vez por subida. */
export function vozDevolvida(s: GameState, andar: number): VozDef | null {
  if (s.tentativa || andar < ANDAR_REGENTE || andar % INTERVALO_REGENTE !== 0 || andar >= ANDAR_FIM_DAS_VOZES || andar < s.andarMax) return null;
  return VOZES[s.vozes] ?? null;
}
