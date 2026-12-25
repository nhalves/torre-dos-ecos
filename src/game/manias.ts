// Monstros com manias: um em cada cinco, no começo da torre, pede um jeito diferente de lutar. Funções puras sobre o rascunho mutável.
import {
  ALARME_CURA,
  ALARME_FRACAO,
  ALARME_MAX_S,
  ATORDOADO_S,
  CASCA_DANO,
  CASCA_S,
  FUJAO_FRACAO,
  FUJAO_MAX_S,
  FUJAO_OURO,
  MANIA_A_CADA,
  MANIA_ATE,
  MANIA_LUTA_MINIMA_S,
  MANIA_MIN_S,
  MANIA_OURO,
  OUVIDO_CURA,
  OUVIDO_S,
} from './config';
import { MANIAS } from './data/manias';
import { IDS_HEROIS } from './data/herois';
import { dpsDoEco } from './ecoAnterior';
import { habilidadeAprendida, semHabilidades } from './habilidades';
import { calcularDPS, lutando } from './herois';
import { anotarProeza } from './proezas';
import type { Combate, EventoJogo, GameState, ManiaId } from './types';

/** A mania ainda vale: não foi respondida nem passou o tempo dela. */
export const maniaViva = (c: Combate): ManiaId | '' => (c.maniaResta > 0 ? c.mania : '');

/** Dano do grupo contra este inimigo: a casca segura uma parte. */
export const multMania = (c: Combate): number => (maniaViva(c) === 'casca' ? CASCA_DANO : 1);

/** Quem pode aparecer agora. O alarme só vem quando alguém já sabe uma habilidade. */
function possiveis(s: GameState): ManiaId[] {
  const sabe = !semHabilidades(s) && IDS_HEROIS.some((id) => habilidadeAprendida(s, id) && lutando(s, id));
  return MANIAS.filter((m) => s.andarAtual >= m.de && (m.id !== 'alarme' || sabe)).map((m) => m.id);
}

/** Decide se o inimigo que acabou de entrar tem uma mania. A vida dele já precisa estar pronta. */
export function sortearMania(s: GameState, chefe: boolean, eventos: EventoJogo[]): void {
  const c = s.combate;
  c.mania = '';
  c.maniaResta = 0;
  c.maniaTotal = 0;
  c.maniaBem = false;
  if (chefe || s.tentativa || s.desafio !== '' || s.andarAtual > MANIA_ATE) return;
  c.maniaEm = Math.max(0, c.maniaEm - 1);
  if (c.maniaEm > 0) return;
  const dps = calcularDPS(s) + dpsDoEco(s);
  const segundos = dps > 0 ? c.hpMax / dps : 0;
  const lista = possiveis(s);
  // quem cai em um instante não dá tempo de responder
  if (lista.length === 0 || segundos < MANIA_LUTA_MINIMA_S) return;
  const vistas = lista.reduce((t, id) => t + s.manias[id], 0);
  const id = lista.find((x) => s.manias[x] === 0) ?? lista[vistas % lista.length];
  c.maniaEm = MANIA_A_CADA;
  c.mania = id;
  c.dourado = false;
  s.manias[id]++;
  c.maniaBem = id !== 'casca';
  const parte = (fracao: number, max: number) => Math.min(max, Math.max(MANIA_MIN_S, segundos * fracao));
  c.maniaResta = c.maniaTotal = { fujao: parte(FUJAO_FRACAO, FUJAO_MAX_S), casca: CASCA_S, ouvido: OUVIDO_S, alarme: parte(ALARME_FRACAO, ALARME_MAX_S) }[id];
  eventos.push({ tipo: 'mania', id, fim: 'comecou' });
}

/** Um acerto no anel ou uma habilidade: quebra a casca, e a habilidade também cala o alarme. */
export function responderMania(s: GameState, com: 'anel' | 'habilidade', eventos: EventoJogo[]): void {
  const c = s.combate;
  const id = maniaViva(c);
  if (id !== 'casca' && !(id === 'alarme' && com === 'habilidade')) return;
  c.maniaResta = 0;
  c.maniaBem = true;
  c.atordoado = Math.max(c.atordoado, ATORDOADO_S);
  eventos.push({ tipo: 'mania', id, fim: 'bem' });
}

/** Um toque fora do anel: quem tem ouvido fino se cura. */
export function ouvirToque(s: GameState, eventos: EventoJogo[]): void {
  const c = s.combate;
  if (maniaViva(c) !== 'ouvido') return;
  c.hp = Math.min(c.hpMax, c.hp + c.hpMax * OUVIDO_CURA);
  if (c.maniaBem) eventos.push({ tipo: 'mania', id: 'ouvido', fim: 'mal' });
  c.maniaBem = false;
}

/** Passa o tempo da mania. Quem chama garante que `dt` não atravessa o fim. Devolve true se o inimigo fugiu. */
export function passarMania(s: GameState, dt: number, eventos: EventoJogo[]): boolean {
  const c = s.combate;
  const id = maniaViva(c);
  if (id === '') return false;
  c.maniaResta = c.maniaResta - dt > 1e-9 ? c.maniaResta - dt : 0;
  if (c.maniaResta > 0 || id === 'ouvido') return false; // o ouvido fino só se cansa
  if (id === 'alarme') c.hp = Math.min(c.hpMax, c.hp + c.hpMax * ALARME_CURA);
  c.maniaBem = false;
  eventos.push({ tipo: 'mania', id, fim: 'mal' });
  return id === 'fujao';
}

/** Quanto a mais paga quem caiu do jeito certo. Também avisa a tela, quando ninguém avisou ainda. */
export function ouroDaMania(s: GameState, eventos: EventoJogo[]): number {
  const { mania, maniaBem } = s.combate;
  if (mania === '' || !maniaBem) return 1;
  anotarProeza(s, 'mania', eventos);
  if (mania === 'fujao' || mania === 'ouvido') eventos.push({ tipo: 'mania', id: mania, fim: 'bem' });
  return mania === 'fujao' ? FUJAO_OURO : MANIA_OURO;
}
