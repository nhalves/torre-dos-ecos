// Duetos: duas habilidades usadas em sequência viram um golpe combinado.
import {
  AFINACAO_VEZES,
  ANDARES_DUETO,
  BONUS_AFINACAO,
  MEMORIA_BONUS_DUETO,
  MONSTROS_OFERENDA,
  MULT_ATORDOADO,
  MULT_OFERENDA,
  MULT_RODA,
  RECARGA_PORTA,
  SEGUNDOS_AVANCAR,
  SEGUNDOS_MISSA,
  SEGUNDOS_PORTA,
  SEGUNDOS_RODA,
  SEGUNDOS_VIDRO,
} from './config';
import { DUETO_POR_ID, DUETOS, type DuetoDef } from './data/duetos';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { regiaoCompleta } from './memorias';
import { temRefrao } from './refroes';
import type { DuetoId, GameState, HeroiId } from './types';

/** Quantos duetos podem estar escolhidos ao mesmo tempo. */
export function vagasDeDueto(s: GameState): number {
  const recorde = Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);
  const abertas = ANDARES_DUETO.filter((a) => recorde >= a).length;
  // o primeiro já abriu mais cedo: quem tocou um continua com ele
  const jaTocou = Object.values(s.duetosTocados).some((n) => n > 0);
  return (jaTocou ? Math.max(1, abertas) : abertas) + s.metal.compras.dueto;
}

/** O outro herói de um dueto escolhido, ou null se ele não toca com ninguém. */
export function duetoDoHeroi(s: GameState, id: HeroiId): { dueto: DuetoDef; parceiro: HeroiId } | null {
  for (const d of s.duetos) {
    const { par } = DUETO_POR_ID[d];
    const i = par.indexOf(id);
    if (i >= 0) return { dueto: DUETO_POR_ID[d], parceiro: par[1 - i] };
  }
  return null;
}

/**
 * Escolhe ou tira um dueto. Cada herói toca em um só, então o novo toma o lugar de quem divide
 * um herói com ele e, se faltar vaga, do mais antigo.
 */
export function alternarDueto(estado: GameState, id: DuetoId): GameState {
  const vagas = vagasDeDueto(estado);
  if (vagas === 0) return estado;
  const s = clonarEstado(estado);
  if (s.duetos.includes(id)) {
    s.duetos = s.duetos.filter((d) => d !== id);
    return s;
  }
  const { par } = DUETO_POR_ID[id];
  s.duetos = [...s.duetos.filter((d) => !DUETO_POR_ID[d].par.some((h) => par.includes(h))), id].slice(-vagas);
  return s;
}

/** Afinação: sobe conforme o dueto é tocado, para sempre. */
export function afinacao(s: GameState, id: DuetoId): number {
  return AFINACAO_VEZES.filter((v) => s.duetosTocados[id] >= v).length;
}

export function proximaAfinacao(s: GameState, id: DuetoId): number | null {
  return AFINACAO_VEZES.find((v) => s.duetosTocados[id] < v) ?? null;
}

export function forcaDoDueto(s: GameState, id: DuetoId): number {
  return 1 + BONUS_AFINACAO * afinacao(s, id) + (regiaoCompleta(s, 6) ? MEMORIA_BONUS_DUETO : 0);
}

/** Alguém deixou a deixa, e este herói pode completar o dueto agora. */
export function esperandoResposta(s: GameState, id: HeroiId): boolean {
  return deixaPara(s, id) !== null;
}

/** Quem abriu a deixa que este herói pode responder: o par do dueto ou, com Dueto aberto, qualquer um. */
export function deixaPara(s: GameState, id: HeroiId): { de: HeroiId; resta: number; dueto: DuetoDef | null } | null {
  const { deixas } = s.combate;
  const d = duetoDoHeroi(s, id);
  if (d && deixas[d.parceiro] > 0) return { de: d.parceiro, resta: deixas[d.parceiro], dueto: d.dueto };
  if (!temRefrao(s, 'duetoAberto')) return null;
  const de = IDS_HEROIS.filter((h) => h !== id && deixas[h] > 0).sort((a, b) => deixas[b] - deixas[a])[0];
  return de ? { de, resta: deixas[de], dueto: null } : null;
}

/** O que o dueto faz, já com a afinação. */
export function efeitoDueto(id: DuetoId, forca: number): string {
  const n = (v: number) => String(Math.round(v * forca));
  switch (id) {
    case 'avancar':
      return `Um golpe que vale ${n(SEGUNDOS_AVANCAR)} s de dano`;
    case 'roda':
      return `+${Math.round((MULT_RODA - 1) * 100)}% de dano por ${n(SEGUNDOS_RODA)} s`;
    case 'vidro':
      return `Atordoa o inimigo por ${n(SEGUNDOS_VIDRO)} s: ele recebe +${Math.round((MULT_ATORDOADO - 1) * 100)}% de dano`;
    case 'missa':
      return `Mais ${n(SEGUNDOS_MISSA)} s no relógio do chefe. Fora de chefe, um golpe de ${n(SEGUNDOS_MISSA)} s de dano`;
    case 'oferenda':
      return `Os próximos ${n(MONSTROS_OFERENDA)} inimigos dão ${MULT_OFERENDA} vezes mais ouro`;
    case 'porta':
      return `Um golpe de ${n(SEGUNDOS_PORTA)} s de dano, e as habilidades dos outros voltam em metade do tempo`;
  }
}

/** Aplica o dueto no rascunho e devolve quantos segundos de dano ele causa na hora. */
export function tocarDueto(s: GameState, id: DuetoId, forcaHabilidade: number): number {
  const c = s.combate;
  const forca = forcaDoDueto(s, id) * forcaHabilidade;
  s.duetosTocados[id]++;
  switch (id) {
    case 'avancar':
      return SEGUNDOS_AVANCAR * forca;
    case 'roda':
      c.roda = SEGUNDOS_RODA * forca;
      return 0;
    case 'vidro':
      c.atordoado = Math.max(c.atordoado, SEGUNDOS_VIDRO * forca);
      return 0;
    case 'missa':
      if (c.chefeTempoRestante === null) return SEGUNDOS_MISSA * forca;
      c.chefeTempoRestante += SEGUNDOS_MISSA * forca;
      return 0;
    case 'oferenda':
      c.oferenda = Math.round(MONSTROS_OFERENDA * forca);
      return 0;
    case 'porta': {
      const { par } = DUETO_POR_ID.porta;
      for (const h of Object.keys(s.recargas) as HeroiId[]) if (!par.includes(h)) s.recargas[h] *= RECARGA_PORTA;
      return SEGUNDOS_PORTA * forca;
    }
  }
}

/** Há vaga sobrando e algum par já recrutado para ocupar. */
export function podeEscolherDueto(s: GameState): boolean {
  if (s.duetos.length >= vagasDeDueto(s)) return false;
  const ocupados = s.duetos.flatMap((d) => DUETO_POR_ID[d].par);
  return DUETOS.some((d) => d.par.every((h) => s.herois[h].nivel > 0 && !ocupados.includes(h)));
}
