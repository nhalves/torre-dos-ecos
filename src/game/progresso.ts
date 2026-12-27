import { NUM_MISSOES } from './config';
import { construcaoRevelada } from './acampamento';
import { CONSTRUCAO_POR_ID, CONSTRUCOES } from './data/construcoes';
import { CONQUISTAS } from './data/conquistas';
import { clonarEstado } from './estado';
import { valorComFolga } from './folga';
import { ehAndarChefe, multOuroMonstro, ouroBaseInimigo } from './monstros';
import { ganharOuro } from './ouro';
import type { EventoJogo, GameState, Missao, TipoMissao } from './types';

export type Rng = () => number;

/** Arredonda para 2 algarismos significativos (metas "bonitas"). */
export function arredondarBonito(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 1;
  if (n < 10) return Math.max(1, Math.round(n));
  const pot = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / pot) * pot;
}

function valorEstatistica(s: GameState, m: Missao): number {
  const e = s.estatisticas;
  switch (m.tipo) {
    case 'derrotarMonstros':
      return e.monstrosDerrotados;
    case 'derrotarChefes':
      return e.chefesDerrotados;
    case 'alcancarAndar':
      return s.andarMax;
    case 'comprarConstrucao':
      return m.construcao ? e.construcoesCompradas[m.construcao] : 0;
    case 'subirNiveis':
      return e.niveisComprados;
    case 'ganharOuro':
      return e.ouroTotal;
    case 'tocar':
      return e.toques;
  }
}

/** Progresso atual da missão (0..alvo). */
export function progressoMissao(s: GameState, m: Missao): number {
  const v = m.tipo === 'alcancarAndar' ? valorEstatistica(s, m) : valorEstatistica(s, m) - m.inicio;
  return Math.max(0, Math.min(m.alvo, Number.isFinite(v) ? v : 0));
}

export function descricaoMissao(m: Missao, fmt: (n: number) => string = String): string {
  switch (m.tipo) {
    case 'derrotarMonstros':
      return `Derrote ${fmt(m.alvo)} monstros`;
    case 'derrotarChefes':
      return m.alvo === 1 ? 'Derrote 1 chefe' : `Derrote ${fmt(m.alvo)} chefes`;
    case 'alcancarAndar':
      return `Alcance o andar ${m.alvo}`;
    case 'comprarConstrucao': {
      const nome = m.construcao ? CONSTRUCAO_POR_ID[m.construcao].nome : 'construções';
      return m.alvo === 1 ? `Suba ${nome} 1 nível` : `Suba ${nome} ${fmt(m.alvo)} níveis`;
    }
    case 'subirNiveis':
      return `Suba ${fmt(m.alvo)} níveis de heróis`;
    case 'ganharOuro':
      return `Ganhe ${fmt(m.alvo)} de ouro`;
    case 'tocar':
      return `Toque ${fmt(m.alvo)} vezes nos monstros`;
  }
}

function escolher<T>(lista: T[], rng: Rng): T {
  return lista[Math.min(lista.length - 1, Math.floor(rng() * lista.length))];
}

/** Ouro "de referência" no ponto atual do jogo, para escalar metas e recompensas. */
function ouroReferencia(s: GameState): number {
  const andar = Math.max(1, ehAndarChefe(s.andarMax) ? s.andarMax - 1 : s.andarMax);
  return valorComFolga(ouroBaseInimigo(andar, false), multOuroMonstro(s));
}

/** O prêmio de agora: o ouro acompanha o andar em que a pessoa está, senão envelhece na lista e atravessa o Sino. */
export const premioMissao = (s: GameState, m: Missao): number => (m.recompensa.tipo === 'ouro' ? arredondarBonito(ouroReferencia(s) * MISSAO_MONSTROS) : m.recompensa.valor);

/** Quantos monstros do andar atual paga uma missão em ouro. */
const MISSAO_MONSTROS = 60;

/** A missão mais perto do fim, da metade em diante: aparece na luta enquanto o Diário ainda é novo. */
export function missaoQuase(s: GameState): Missao | null {
  if (s.estatisticas.prestigios > 0 || s.tentativa) return null;
  let melhor: Missao | null = null;
  let parte = 0.5;
  for (const m of s.missoes) {
    if (m.tipo === 'alcancarAndar') continue; // o andar já está escrito no topo
    const p = m.alvo > 0 ? progressoMissao(s, m) / m.alvo : 0;
    if (p >= parte && p < 1) [melhor, parte] = [m, p];
  }
  return melhor;
}

export function gerarMissao(s: GameState, rng: Rng): Missao {
  const h = s.estatisticas.andarMaxHistorico;
  const usados = new Set(s.missoes.map((m) => m.tipo));
  const tipos: TipoMissao[] = ['derrotarMonstros', 'alcancarAndar', 'comprarConstrucao', 'subirNiveis', 'ganharOuro', 'tocar'];
  if (h >= 9) tipos.push('derrotarChefes');
  const livres = tipos.filter((t) => !usados.has(t));
  const tipo = escolher(livres.length ? livres : tipos, rng);
  const id = `m${s.proximoId++}`;
  const m: Missao = { id, tipo, alvo: 1, inicio: 0, recompensa: { tipo: 'ouro', valor: 0 } };
  switch (tipo) {
    case 'derrotarMonstros':
      m.alvo = arredondarBonito(50 + h * 8);
      break;
    case 'derrotarChefes':
      m.alvo = 1 + Math.floor(h / 40);
      break;
    case 'alcancarAndar':
      m.alvo = s.andarMax + 2 + Math.floor(h / 25);
      break;
    case 'comprarConstrucao': {
      const reveladas = CONSTRUCOES.filter((c) => construcaoRevelada(s, c.id));
      const c = reveladas.length > 1 ? escolher(reveladas.slice(-3), rng) : CONSTRUCOES[0];
      m.construcao = c.id;
      m.alvo = 1 + Math.min(4, Math.floor(h / 40));
      break;
    }
    case 'subirNiveis':
      m.alvo = arredondarBonito(10 + h * 1.5);
      break;
    case 'ganharOuro':
      m.alvo = arredondarBonito(ouroReferencia(s) * 120);
      break;
    case 'tocar':
      m.alvo = arredondarBonito(Math.min(300, 50 + h * 2));
      break;
  }
  m.inicio = m.tipo === 'alcancarAndar' ? 0 : valorEstatistica(s, m);
  if (rng() < 1 / 3) {
    m.recompensa = { tipo: 'fragmentos', valor: arredondarBonito(5 + h / 3) };
  } else {
    m.recompensa = { tipo: 'ouro', valor: arredondarBonito(ouroReferencia(s) * MISSAO_MONSTROS) };
  }
  return m;
}

/**
 * Confere conquistas e missões. Muta o rascunho e registra eventos.
 * Missão concluída paga a recompensa e é trocada por uma nova.
 */
export function atualizarProgressoRascunho(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  if (s.tentativa) return;
  for (const c of CONQUISTAS) {
    if (!s.conquistas.includes(c.id) && c.condicao(s)) {
      s.conquistas.push(c.id);
      eventos.push({ tipo: 'conquista', id: c.id });
    }
  }
  for (let i = 0; i < s.missoes.length; i++) {
    const m = s.missoes[i];
    if (progressoMissao(s, m) >= m.alvo) {
      const valor = premioMissao(s, m);
      if (m.recompensa.tipo === 'ouro') ganharOuro(s, valor);
      else s.fragmentos += valor;
      s.estatisticas.missoesConcluidas++;
      eventos.push({ tipo: 'missao', missao: { ...m, recompensa: { ...m.recompensa, valor } } });
      s.missoes.splice(i, 1);
      s.missoes.splice(i, 0, gerarMissao(s, rng));
    }
  }
  while (s.missoes.length < NUM_MISSOES) s.missoes.push(gerarMissao(s, rng));
}

/** Versão pura, para usar depois de ações do jogador. */
export function atualizarProgresso(estado: GameState, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const s = clonarEstado(estado);
  const eventos: EventoJogo[] = [];
  atualizarProgressoRascunho(s, rng, eventos);
  const mudou = eventos.length > 0 || s.missoes.length !== estado.missoes.length;
  return { estado: mudou ? s : estado, eventos };
}
