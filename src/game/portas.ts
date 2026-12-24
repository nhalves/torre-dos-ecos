// Encruzilhadas: quando aparecem, qual porta vale em cada andar e as perguntas que as outras regras fazem sobre ela.
import {
  ANDAR_PORTAS,
  ANDARES_POR_PORTA,
  PORTA_ALCANCE,
  PORTA_COFRE_OURO,
  PORTA_ESPERA_S,
  PORTA_PEDAGIO_CUSTO,
  PORTA_POCO_OURO,
  PORTA_REFROES_MAX,
  PORTA_TORTA_OURO,
} from './config';
import { PORTA_POR_ID, PORTAS } from './data/portas';
import { clonarEstado, portasIniciais } from './estado';
import type { EventoJogo, GameState, PortaId, TipoPorta } from './types';

type Rng = () => number;

/** Número do trecho deste andar, contando do 301 (negativo = antes das encruzilhadas). */
export const trechoDoAndar = (andar: number): number => Math.floor((andar - ANDAR_PORTAS - 1) / ANDARES_POR_PORTA);
export const inicioDoTrecho = (trecho: number): number => ANDAR_PORTAS + 1 + trecho * ANDARES_POR_PORTA;
export const fimDoTrecho = (trecho: number): number => ANDAR_PORTAS + (trecho + 1) * ANDARES_POR_PORTA;

/** A porta que vale na luta de agora. Dentro de uma câmara ou na torre da semana, nenhuma. */
export function portaAtual(s: GameState): PortaId | null {
  if (s.tentativa || s.camaras.luta) return null;
  return s.portas.caminho[trechoDoAndar(s.andarAtual)]?.porta || null;
}

export const naPorta = (s: GameState, id: PortaId): boolean => portaAtual(s) === id;

/** O grupo está parado diante das duas portas. */
export function naEncruzilhada(s: GameState): boolean {
  return s.portas.oferta.length > 0 && !s.camaras.luta && !s.tentativa && trechoDoAndar(s.andarAtual) >= s.portas.caminho.length;
}

/** O grupo passa correndo: repete a última porta, sem perguntar e sem prêmio. */
function passaCorrendo(s: GameState, trecho: number): boolean {
  return s.portas.ultima !== '' && fimDoTrecho(trecho) < s.estatisticas.andarMaxHistorico * PORTA_ALCANCE;
}

/** Portas que não fariam nada pela pessoa agora. */
function semSentido(s: GameState, id: PortaId): boolean {
  return id === 'semeco' && (s.desafio === 'silencio' || s.reliquias.usando.includes('rolha') || s.portas.refroes >= PORTA_REFROES_MAX);
}

/** Duas portas de tipos diferentes, nunca a do trecho anterior. Uma é sempre do tipo preferido. */
export function sortearPortas(s: GameState, rng: Rng): PortaId[] {
  const anterior = s.portas.caminho.at(-1)?.porta;
  const livres = PORTAS.filter((p) => p.id !== anterior && !semSentido(s, p.id));
  const tirar = (lista: typeof livres) => lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))];
  const a = tirar(s.portas.sozinho ? livres.filter((p) => p.tipo === s.portas.sozinho) : livres);
  const b = tirar(livres.filter((p) => p.tipo !== a.tipo));
  return rng() < 0.5 ? [a.id, b.id] : [b.id, a.id];
}

/** A que o grupo escolhe sem ninguém: a do tipo preferido ou a da esquerda. */
export function portaPreferida(s: GameState): PortaId {
  const { oferta, sozinho } = s.portas;
  return oferta.find((id) => PORTA_POR_ID[id].tipo === sozinho) ?? oferta[0];
}

/** O grupo atravessa a porta (rascunho mutável). */
export function entrarNaPorta(s: GameState, id: PortaId, eventos: EventoJogo[], repetida = false): void {
  const { portas } = s;
  portas.caminho.push({ porta: id, premio: !repetida });
  portas.oferta = [];
  portas.espera = 0;
  portas.ultima = id;
  if (!portas.conhecidas.includes(id)) portas.conhecidas.push(id);
  if (id === 'pedagio') s.ouro *= 1 - PORTA_PEDAGIO_CUSTO;
  eventos.push({ tipo: 'porta', id, repetida });
}

/** Ao chegar a um trecho novo: passa direto ou mostra as duas portas (rascunho mutável). */
export function prepararEncruzilhada(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  if (s.tentativa) return;
  const { portas } = s;
  const trecho = trechoDoAndar(s.andarAtual);
  // quem já estava lá em cima começa na próxima
  while (portas.caminho.length < trecho) portas.caminho.push({ porta: '', premio: false });
  if (trecho < 0 || trecho < portas.caminho.length) return;
  if (portas.oferta.length === 0) {
    if (passaCorrendo(s, trecho)) return entrarNaPorta(s, portas.ultima as PortaId, eventos, true);
    portas.oferta = sortearPortas(s, rng);
    if (portas.direto) return entrarNaPorta(s, portaPreferida(s), eventos);
    eventos.push({ tipo: 'encruzilhada' });
  }
  portas.espera = PORTA_ESPERA_S;
}

/** Quem estava lendo outra coisa volta com o tempo inteiro para escolher. */
export function esperarDeNovo(estado: GameState): GameState {
  if (!naEncruzilhada(estado)) return estado;
  return { ...estado, portas: { ...estado.portas, espera: PORTA_ESPERA_S } };
}

/** Como o grupo escolhe quando a pessoa não está: tipo preferido e se espera por ela. */
export function preferirPorta(estado: GameState, sozinho: TipoPorta | '', direto = estado.portas.direto): GameState {
  const s = clonarEstado(estado);
  s.portas.sozinho = sozinho;
  s.portas.direto = direto;
  return s;
}

/** O Sino apaga o caminho; o que a pessoa conheceu e prefere fica (rascunho mutável). */
export function recomecarPortas(s: GameState): void {
  const { sozinho, direto, ultima, conhecidas } = s.portas;
  s.portas = { ...portasIniciais(), sozinho, direto, ultima, conhecidas };
}

/** Andar da próxima encruzilhada desta subida. */
export function proximaEncruzilhada(s: GameState): number {
  return fimDoTrecho(Math.max(-1, trechoDoAndar(s.andarMax)));
}

export const portasAbertas = (s: GameState): boolean => s.portas.conhecidas.length > 0 || s.portas.oferta.length > 0;

/** Ouro a mais (ou a menos) de cada inimigo. */
export function multOuroPorta(s: GameState, chefe: boolean): number {
  const porta = portaAtual(s);
  if (porta === 'torta') return chefe ? 1 : PORTA_TORTA_OURO;
  if (porta === 'cofre') return chefe ? PORTA_COFRE_OURO : 1;
  return porta === 'poco' && !chefe ? PORTA_POCO_OURO : 1;
}
