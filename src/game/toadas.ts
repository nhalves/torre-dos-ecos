// Toadas: o ritmo de cada subida. Muda a trilha inteira e uma regra da luta, e vai embora no próximo Sino.
import {
  BAIAO_A_CADA,
  BAIAO_DANO,
  CIRANDA_DANO,
  CIRANDA_ESPERA_S,
  FREVO_DANO,
  TOADAS_NA_MESA,
  VALSA_DANO,
} from './config';
import { TOADAS } from './data/toadas';
import { clonarEstado } from './estado';
import { embaralhar } from './sorteio';
import type { EventoJogo, GameState, ToadaId } from './types';

const IDS = TOADAS.map((t) => t.id);

/** O segundo Sino traz as toadas: no primeiro, a novidade são os Ecos. Desafios e a torre da semana têm regras próprias. */
export const toadasAbertas = (s: GameState): boolean => s.estatisticas.prestigios > 1 && !s.tentativa;

/** O ritmo que vale agora. As câmaras tocam a música delas. */
export const toadaAgora = (s: GameState): ToadaId | '' => (s.tentativa || s.desafio !== '' || s.camaras.luta ? '' : s.toada.atual);

export const naToada = (s: GameState, id: ToadaId): boolean => toadaAgora(s) === id;

function comecar(s: GameState, id: ToadaId, sozinho: boolean, eventos: EventoJogo[]): void {
  s.toada.atual = id;
  s.toada.mesa = [];
  s.toada.conta = 0;
  eventos.push({ tipo: 'toada', id, sozinho });
}

/** Põe três toadas na mesa de quem ainda não escolheu nesta subida (rascunho mutável). */
export function prepararToada(s: GameState, rng: () => number, eventos: EventoJogo[]): void {
  const { toada } = s;
  if (!toadasAbertas(s) || s.desafio !== '' || toada.atual !== '') return;
  if (toada.mesa.length === 0) {
    toada.mesa = embaralhar(IDS.filter((id) => id !== toada.ultima), rng).slice(0, TOADAS_NA_MESA);
    if (!toada.sozinho) eventos.push({ tipo: 'toadaChegou' });
  }
  if (toada.sozinho) comecar(s, toada.mesa[0], true, eventos);
}

export function escolherToada(estado: GameState, id: ToadaId): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!toadasAbertas(estado) || estado.toada.atual !== '' || !estado.toada.mesa.includes(id)) return { estado, eventos };
  const s = clonarEstado(estado);
  comecar(s, id, false, eventos);
  return { estado: s, eventos };
}

/** Liga ou desliga a escolha do grupo. */
export function toadaSozinha(estado: GameState, sozinho: boolean): GameState {
  const s = clonarEstado(estado);
  s.toada.sozinho = sozinho;
  return s;
}

/** O Sino leva a toada da subida (rascunho mutável). */
export function recomecarToada(s: GameState): void {
  const { toada } = s;
  if (toada.atual !== '') toada.ultima = toada.atual;
  toada.atual = '';
  toada.mesa = [];
  toada.conta = 0;
}

// ---------- O que mudam na conta ----------

/** Dano do grupo nesta subida, conforme a luta. */
export function multToada(s: GameState): number {
  switch (toadaAgora(s)) {
    case 'valsa':
      return VALSA_DANO;
    case 'baiao':
      return BAIAO_DANO;
    case 'frevo':
      return s.combate.chefeTempoRestante === null ? FREVO_DANO : 1;
    case 'ciranda':
      return s.combate.quieto >= CIRANDA_ESPERA_S ? CIRANDA_DANO : 1;
    default:
      return 1;
  }
}

/** No Baião, o próximo monstro comum é o dourado. */
export const vezDoDourado = (s: GameState): boolean => naToada(s, 'baiao') && s.toada.conta === BAIAO_A_CADA - 1;

/** Limites para um save escrito à mão (rascunho mutável). */
export function arrumarToada(s: GameState): void {
  const { toada } = s;
  if (!IDS.some((id) => id === toada.atual)) toada.atual = '';
  if (!IDS.some((id) => id === toada.ultima)) toada.ultima = '';
  if (toada.atual !== '') toada.mesa = [];
  toada.conta = Math.floor(toada.conta) % BAIAO_A_CADA;
}
