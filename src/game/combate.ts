import {
  AVISO_GOLPE_S,
  BONUS_SEQUENCIA,
  CURA_FRACAO,
  ENGOLIR_S,
  ESCUDO_S,
  FORCA_AUTOMATICA,
  INTERVALO_GOLPE_S,
  MAX_ABATES_POR_PASSO,
  MONSTROS_POR_ANDAR,
  MULT_CRITICO,
  MULT_PERFEITO,
  PRIMEIRO_GOLPE_S,
  SEQUENCIA_MAX,
  SILENCIO_S,
  TEMPO_ENTRE_MONSTROS_S,
  TEMPO_SEQUENCIA_S,
} from './config';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { aplicarHabilidade, dpsEfetivo, escolherAutomatica, habilidadeAprendida, interromperGolpe, multAlvo, podeUsarHabilidade } from './habilidades';
import { chanceCritico, danoToque, tempoChefe } from './herois';
import { aoDerrotarInimigo } from './drops';
import { chefeDoAndar, ehAndarChefe, hpInimigo, ouroInimigo } from './monstros';
import { ganharOuro } from './ouro';
import type { EventoJogo, GameState, HeroiId, Ritmo } from './types';

export type Rng = () => number;

/** Prepara o inimigo do andar atual com HP cheio. */
export function iniciarInimigo(s: GameState): void {
  const hp = hpInimigo(s.andarAtual);
  s.combate.hpMax = hp;
  s.combate.hp = hp;
  s.combate.chefeTempoRestante = ehAndarChefe(s.andarAtual) ? tempoChefe(s) : null;
  s.combate.golpeEm = PRIMEIRO_GOLPE_S;
  s.combate.aviso = 0;
  s.combate.escudo = 0;
  s.combate.atordoado = 0;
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
  const ouro = ouroInimigo(s, s.andarAtual, chefe) * Math.max(1, s.combate.dedoLeve);
  s.combate.dedoLeve = 0;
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

/** O golpe anunciado acontece. */
function acertarGolpe(s: GameState, eventos: EventoJogo[]): void {
  const c = s.combate;
  const { golpe } = chefeDoAndar(s.andarAtual);
  switch (golpe) {
    case 'engolir':
      c.chefeTempoRestante = Math.max(0, (c.chefeTempoRestante ?? 0) - ENGOLIR_S);
      break;
    case 'escudo':
      c.escudo = ESCUDO_S;
      break;
    case 'cura':
      c.hp = Math.min(c.hpMax, c.hp + c.hpMax * CURA_FRACAO);
      break;
    case 'silencio':
      for (const id of IDS_HEROIS) if (habilidadeAprendida(s, id)) s.recargas[id] += SILENCIO_S;
      break;
  }
  eventos.push({ tipo: 'golpeAcertou', golpe });
}

/** Contadores que mudam o dano: a simulação nunca passa por cima do fim de um deles. */
const DURACOES = ['rufar', 'certeira', 'estilhaco', 'escudo', 'atordoado'] as const;

/** Avança o combate automático `dt` segundos (rascunho mutável). */
export function passoCombate(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  for (const id of IDS_HEROIS) s.recargas[id] = Math.max(0, s.recargas[id] - dt);
  s.combate.sequenciaTempo = Math.max(0, s.combate.sequenciaTempo - dt);
  if (s.combate.sequenciaTempo <= 0) s.combate.sequencia = 0;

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
    const auto = escolherAutomatica(s);
    if (auto) {
      aplicarHabilidade(s, auto, FORCA_AUTOMATICA, eventos);
      if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
      continue;
    }
    const chefe = c.chefeTempoRestante !== null;
    const dps = dpsEfetivo(s);
    let trecho = t;
    for (const d of DURACOES) if (c[d] > 0) trecho = Math.min(trecho, c[d]);
    if (chefe) trecho = Math.min(trecho, c.chefeTempoRestante as number, c.aviso > 0 ? c.aviso : c.golpeEm);
    const tempoMatar = dps > 0 ? c.hp / dps : Infinity;
    const venceu = tempoMatar <= trecho;
    if (venceu) trecho = tempoMatar;

    t -= trecho;
    for (const d of DURACOES) c[d] = gastar(c[d], trecho);
    if (venceu) {
      derrotarInimigo(s, rng, eventos);
      continue;
    }
    c.hp = Math.max(0, c.hp - dps * trecho);
    if (!chefe) continue;
    c.chefeTempoRestante = gastar(c.chefeTempoRestante as number, trecho);
    if (c.aviso > 0) {
      c.aviso = gastar(c.aviso, trecho);
      if (c.aviso <= 0) acertarGolpe(s, eventos);
    } else {
      c.golpeEm = gastar(c.golpeEm, trecho);
      if (c.golpeEm <= 0) {
        c.golpeEm = INTERVALO_GOLPE_S - AVISO_GOLPE_S;
        c.aviso = AVISO_GOLPE_S;
        eventos.push({ tipo: 'golpeAnunciado' });
      }
    }
    if ((c.chefeTempoRestante as number) <= 0) falharChefe(s, eventos);
  }
}

/** Subtrai sem deixar sobras de arredondamento, que virariam passos minúsculos. */
function gastar(valor: number, uso: number): number {
  const r = valor - uso;
  return r > 1e-9 ? r : 0;
}

export interface ResultadoToque {
  estado: GameState;
  dano: number;
  critico: boolean;
  eventos: EventoJogo[];
}

/** Toque no monstro: 1 + 5% do DPS. No compasso é sempre crítico, vale mais e soma sequência. */
export function tocarInimigo(estado: GameState, rng: Rng = Math.random, ritmo: Ritmo = 'normal'): ResultadoToque {
  const eventos: EventoJogo[] = [];
  if (estado.combate.espera > 0) return { estado, dano: 0, critico: false, eventos };
  const s = clonarEstado(estado);
  const c = s.combate;
  const critico = ritmo === 'perfeito' || c.certeira > 0 || rng() < chanceCritico(s);
  let mult = critico ? MULT_CRITICO : 1;
  if (ritmo === 'perfeito') {
    mult = MULT_PERFEITO * (1 + BONUS_SEQUENCIA * Math.min(c.sequencia, SEQUENCIA_MAX));
    c.sequencia++;
    c.sequenciaTempo = TEMPO_SEQUENCIA_S;
    s.estatisticas.perfeitos++;
    s.estatisticas.melhorSequencia = Math.max(s.estatisticas.melhorSequencia, c.sequencia);
    interromperGolpe(s, eventos);
  } else if (ritmo === 'cedo') {
    c.sequencia = 0;
  }
  const dano = danoToque(s) * mult * multAlvo(s);
  s.estatisticas.toques++;
  c.hp = Math.max(0, c.hp - dano);
  if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, dano, critico, eventos };
}

/** Usa a habilidade de um herói pela mão do jogador (força total). */
export function usarHabilidade(estado: GameState, id: HeroiId, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!podeUsarHabilidade(estado, id)) return { estado, eventos };
  const s = clonarEstado(estado);
  aplicarHabilidade(s, id, 1, eventos);
  if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, eventos };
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
