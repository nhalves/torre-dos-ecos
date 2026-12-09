import { MAX_ABATES_POR_PASSO, MONSTROS_POR_ANDAR, MULT_CRITICO, TEMPO_ENTRE_MONSTROS_S } from './config';
import { clonarEstado } from './estado';
import { calcularDPS, chanceCritico, danoToque, tempoChefe } from './herois';
import { aoDerrotarInimigo } from './drops';
import { ehAndarChefe, hpInimigo, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import type { EventoJogo, GameState } from './types';

export type Rng = () => number;

/** Prepara o inimigo do andar atual com HP cheio. */
export function iniciarInimigo(s: GameState): void {
  const hp = hpInimigo(s.andarAtual);
  s.combate.hpMax = hp;
  s.combate.hp = hp;
  s.combate.chefeTempoRestante = ehAndarChefe(s.andarAtual) ? tempoChefe(s) : null;
}

function irParaAndar(s: GameState, andar: number, eventos: EventoJogo[]): void {
  s.andarAtual = Math.max(1, andar);
  s.monstrosNoAndar = 0;
  if (s.andarAtual > s.andarMax) {
    s.andarMax = s.andarAtual;
    eventos.push({ tipo: 'novoAndar', andar: s.andarAtual });
  }
  if (s.andarAtual > s.estatisticas.andarMaxHistorico) s.estatisticas.andarMaxHistorico = s.andarAtual;
}

function derrotarInimigo(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  const chefe = s.combate.chefeTempoRestante !== null;
  const ouro = ouroInimigo(s, s.andarAtual, chefe);
  ganharOuro(s, ouro);
  s.estatisticas.monstrosDerrotados++;
  eventos.push({ tipo: 'abate', chefe, ouro });
  aoDerrotarInimigo(s, chefe, rng, eventos);
  if (chefe) {
    s.estatisticas.chefesDerrotados++;
    irParaAndar(s, s.andarAtual + 1, eventos);
  } else {
    s.monstrosNoAndar = Math.min(MONSTROS_POR_ANDAR, s.monstrosNoAndar + 1);
    if (s.monstrosNoAndar >= MONSTROS_POR_ANDAR && s.combate.autoSubir) irParaAndar(s, s.andarAtual + 1, eventos);
  }
  s.combate.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s);
}

function falharChefe(s: GameState, eventos: EventoJogo[]): void {
  const andar = s.andarAtual;
  s.estatisticas.chefesFalhados++;
  s.andarAtual = Math.max(1, andar - 1);
  s.monstrosNoAndar = MONSTROS_POR_ANDAR;
  s.combate.autoSubir = false;
  s.combate.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s);
  eventos.push({ tipo: 'chefeFalhou', andar });
}

/** Avança o combate automático `dt` segundos (rascunho mutável). */
export function passoCombate(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  let t = dt;
  let iter = 0;
  while (t > 1e-9 && iter++ < MAX_ABATES_POR_PASSO * 2) {
    const c = s.combate;
    if (c.espera > 0) {
      const uso = Math.min(c.espera, t);
      c.espera -= uso;
      t -= uso;
      continue;
    }
    const chefe = c.chefeTempoRestante !== null;
    const dps = calcularDPS(s, chefe);
    const tempoMatar = dps > 0 ? c.hp / dps : Infinity;
    if (chefe) {
      const limite = Math.min(t, c.chefeTempoRestante as number);
      if (tempoMatar <= limite) {
        t -= tempoMatar;
        derrotarInimigo(s, rng, eventos);
      } else {
        c.hp = Math.max(0, c.hp - dps * limite);
        c.chefeTempoRestante = Math.max(0, (c.chefeTempoRestante as number) - limite);
        t -= limite;
        if (c.chefeTempoRestante <= 0) falharChefe(s, eventos);
      }
    } else if (tempoMatar <= t) {
      t -= tempoMatar;
      derrotarInimigo(s, rng, eventos);
    } else {
      c.hp = Math.max(0, c.hp - dps * t);
      t = 0;
    }
  }
}

export interface ResultadoToque {
  estado: GameState;
  dano: number;
  critico: boolean;
  eventos: EventoJogo[];
}

/** Toque no monstro: 1 + 5% do DPS, com chance de crítico. */
export function tocarInimigo(estado: GameState, rng: Rng = Math.random): ResultadoToque {
  const eventos: EventoJogo[] = [];
  if (estado.combate.espera > 0) return { estado, dano: 0, critico: false, eventos };
  const s = clonarEstado(estado);
  const critico = rng() < chanceCritico(s);
  const dano = danoToque(s) * (critico ? MULT_CRITICO : 1);
  s.estatisticas.toques++;
  s.combate.hp = Math.max(0, s.combate.hp - dano);
  if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, dano, critico, eventos };
}

export function alternarAutoSubir(estado: GameState): GameState {
  const s = clonarEstado(estado);
  s.combate.autoSubir = !s.combate.autoSubir;
  if (s.combate.autoSubir && s.monstrosNoAndar >= MONSTROS_POR_ANDAR && !ehAndarChefe(s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
    iniciarInimigo(s);
  }
  return s;
}

/** Liga o auto-subir e, se o andar já foi limpo, vai direto para o próximo (o chefe). */
export function desafiarChefe(estado: GameState): GameState {
  const s = clonarEstado(estado);
  s.combate.autoSubir = true;
  if (s.monstrosNoAndar >= MONSTROS_POR_ANDAR && !ehAndarChefe(s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
  }
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}

/** Navega entre andares já alcançados. Descer desliga o auto-subir. */
export function mudarAndar(estado: GameState, delta: number): GameState {
  const alvo = Math.min(estado.andarMax, Math.max(1, estado.andarAtual + delta));
  if (alvo === estado.andarAtual) return estado;
  const s = clonarEstado(estado);
  s.andarAtual = alvo;
  s.monstrosNoAndar = alvo < s.andarMax ? MONSTROS_POR_ANDAR : 0;
  if (delta < 0) s.combate.autoSubir = false;
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}
