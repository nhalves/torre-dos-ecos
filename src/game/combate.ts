import {
  ANDAR_CAMARAS,
  AVISO_GOLPE_S,
  BONUS_SEQUENCIA,
  CAPITA_POR_ACERTO_S,
  CHEFE_DE_VERDADE_S,
  CURA_FRACAO,
  ENGOLIR_S,
  ESCUDO_S,
  INTERVALO_GOLPE_S,
  MAX_ABATES_POR_PASSO,
  MEMORIA_BONUS_ACERTO,
  MULT_CRITICO,
  MULT_OFERENDA,
  NOTA_CHEIA_A_CADA,
  PRIMEIRO_GOLPE_S,
  REFRAO_CONTRATEMPO_S,
  REFRAO_DOBRO_BATIDAS,
  REFRAO_ENSAIO_MANUAL,
  REFRAO_FOLEGO_ESPERA_S,
  REFRAO_FOLEGO_S,
  REFRAO_PRECO_VIDA,
  REFRAO_REGENCIA_A_CADA,
  REFRAO_REGENCIA_S,
  REFRAO_RELOGIO,
  REFRAO_ULTIMA,
  REFRAO_ULTIMA_CHEFE,
  REFRAO_UNISSONO_A_CADA_S,
  REFRAO_UNISSONO_S,
  RONDA_ESPERA_S,
  SEGUNDOS_NOTA_CHEIA,
  SILENCIO_S,
  SOLISTA_ACERTO,
  SOLISTA_POR_ACERTO_S,
  TEMPO_APOS_CHEFE_S,
  TEMPO_ARRASTA_RELOGIO,
  TEMPO_ENTRE_MONSTROS_S,
  TEMPO_SEQUENCIA_S,
} from './config';
import { temClasse } from './classes';
import { HABILIDADES } from './data/habilidades';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, recargasIniciais } from './estado';
import { adiantarHabilidades, aplicarHabilidade, cercado, dpsEfetivo, golpeDoGrupo, escolherAutomatica, habilidadeAprendida, interromperGolpe, multAlvo, podeUsarHabilidade, rufarDaSentinela } from './habilidades';
import { chanceCritico, danoToque, tempoChefe } from './herois';
import { aoDerrotarInimigo } from './drops';
import { ehAndarChefe, hpInimigo, ouroInimigo } from './monstros';
import { forcaAutomatica, multAcerto, sequenciaMax } from './partitura';
import { proximaCena, regiaoCompleta, vozDevolvida } from './memorias';
import { conferirDesafio } from './desafios';
import { chanceDourado, despertou, monstrosPorAndar, multOuroRefroes, temRefrao } from './refroes';
import { ganharOuro } from './ouro';
import { forcaDoEco } from './ecoAnterior';
import { aliviarCalor, ateMudarRegra, golpeAtual, novaMelodia, passarRegra, prepararRegra, tempoArrasta, temRegra, tocarNota } from './regras';
import { cobrirGrupo, perderCamara, pisoDaVida, responderAoGolpe, segurarVida, vencerCamara } from './camaras';
import type { EventoJogo, GameState, HeroiId, Ritmo } from './types';

export type Rng = () => number;

/** Prepara o inimigo do andar atual com HP cheio. */
export function iniciarInimigo(s: GameState, rng: Rng = Math.random, eventos: EventoJogo[] = []): void {
  const chefe = ehAndarChefe(s.andarAtual);
  const hp = hpInimigo(s.andarAtual) * (!chefe && temRefrao(s, 'precoAlto') ? REFRAO_PRECO_VIDA : 1);
  s.combate.hpMax = hp;
  s.combate.hp = hp;
  s.combate.chefeTempoRestante = chefe ? tempoChefe(s) : null;
  const chance = chefe ? 0 : chanceDourado(s);
  s.combate.dourado = chance > 0 && rng() < chance;
  s.combate.golpeEm = PRIMEIRO_GOLPE_S;
  s.combate.aviso = 0;
  s.combate.escudo = 0;
  s.combate.atordoado = 0;
  s.combate.golpesDados = 0;
  if (chefe) {
    rufarDaSentinela(s, eventos);
    if (temRefrao(s, 'abertura')) s.recargas = recargasIniciais();
  }
  prepararRegra(s);
  if (temRegra(s, 'melodia') && s.combate.melodia.length === 0) s.combate.melodia = novaMelodia(rng);
}

function irParaAndar(s: GameState, andar: number, eventos: EventoJogo[]): void {
  const tinhaEco = forcaDoEco(s) > 0;
  s.andarAtual = Math.max(1, andar);
  s.monstrosNoAndar = 0;
  if (tinhaEco && forcaDoEco(s) === 0) eventos.push({ tipo: 'ecoPartiu' });
  if (s.andarAtual > s.andarMax) {
    s.andarMax = s.andarAtual;
    eventos.push({ tipo: 'novoAndar', andar: s.andarAtual });
    conferirDesafio(s, eventos);
  }
  s.metal.recorde = Math.max(s.metal.recorde, s.andarAtual);
  const recorde = s.estatisticas.andarMaxHistorico;
  if (s.andarAtual > recorde) s.estatisticas.andarMaxHistorico = s.andarAtual;
  if (recorde < ANDAR_CAMARAS && s.andarAtual >= ANDAR_CAMARAS) eventos.push({ tipo: 'camarasAbertas' });
}

/** Andar vencido lutando: conta para a Subida sem pausa. */
function subirAndar(s: GameState, eventos: EventoJogo[]): void {
  s.refroes.andares++;
  irParaAndar(s, s.andarAtual + 1, eventos);
}

const andarLimpo = (s: GameState) => s.monstrosNoAndar >= monstrosPorAndar(s);

function derrotarInimigo(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  if (s.camaras.luta) return vencerCamara(s, rng, eventos);
  const chefe = s.combate.chefeTempoRestante !== null;
  const deVerdade = chefe && s.combate.hpMax > dpsEfetivo(s) * CHEFE_DE_VERDADE_S;
  const ouro = ouroInimigo(s, s.andarAtual, chefe) * multOuroRefroes(s, chefe) * Math.max(1, s.combate.dedoLeve) * (s.combate.oferenda > 0 ? MULT_OFERENDA : 1);
  if (chefe && s.combate.dedoLeve > 0 && temClasse(s, 'gatuna')) {
    eventos.push({ tipo: 'classe', id: 'gatuna' });
    aoDerrotarInimigo(s, true, rng, eventos);
  }
  s.combate.dedoLeve = 0;
  if (s.combate.oferenda > 0) s.combate.oferenda--;
  ganharOuro(s, ouro);
  s.estatisticas.monstrosDerrotados++;
  eventos.push({ tipo: 'abate', chefe, ouro });
  aoDerrotarInimigo(s, chefe, rng, eventos);
  if (chefe && temRefrao(s, 'caixinha')) aoDerrotarInimigo(s, true, rng, eventos);
  if (chefe) {
    s.estatisticas.chefesDerrotados++;
    if (s.andarAtual >= s.estatisticas.andarMaxHistorico) {
      // chefe vencido pela primeira vez na vida
      s.camaras.chaves++;
      eventos.push({ tipo: 'chave' });
    }
    const cena = proximaCena(s, s.andarAtual);
    if (cena) {
      s.cenas.push(cena.id);
      eventos.push({ tipo: 'cena', id: cena.id });
    }
    const voz = vozDevolvida(s, s.andarAtual);
    if (voz) {
      s.vozes++;
      eventos.push({ tipo: 'voz', id: voz.heroi });
    }
    subirAndar(s, eventos);
  } else {
    s.monstrosNoAndar = Math.min(monstrosPorAndar(s), s.monstrosNoAndar + 1);
    if (andarLimpo(s) && s.combate.autoSubir) subirAndar(s, eventos);
  }
  s.combate.espera = deVerdade ? TEMPO_APOS_CHEFE_S : TEMPO_ENTRE_MONSTROS_S;
  if (s.combate.estilhaco > 0 && temClasse(s, 'vidreira')) s.combate.estilhaco = Math.max(s.combate.estilhaco, HABILIDADES.lucia.duracaoS);
  iniciarInimigo(s, rng, eventos);
}

function falharChefe(s: GameState, eventos: EventoJogo[]): void {
  if (s.camaras.luta) return perderCamara(s, 'tempo', eventos);
  const andar = s.andarAtual;
  s.estatisticas.chefesFalhados++;
  s.andarAtual = Math.max(1, andar - 1);
  s.monstrosNoAndar = monstrosPorAndar(s);
  s.refroes.andares = 0;
  s.combate.autoSubir = false;
  s.combate.espera = TEMPO_ENTRE_MONSTROS_S;
  iniciarInimigo(s);
  eventos.push({ tipo: 'chefeFalhou', andar });
}

/** O golpe anunciado acontece. */
function acertarGolpe(s: GameState, eventos: EventoJogo[]): void {
  const c = s.combate;
  const { golpe } = golpeAtual(s);
  c.copiando = '';
  switch (golpe) {
    case 'engolir':
      if (c.chefeTempoRestante !== null) c.chefeTempoRestante = Math.max(0, c.chefeTempoRestante - ENGOLIR_S);
      else c.escudo = ESCUDO_S; // monstro comum não tem relógio: a cópia protege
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
const DURACOES = ['rufar', 'certeira', 'estilhaco', 'roda', 'escudo', 'atordoado'] as const;

/** Avança o combate automático `dt` segundos (rascunho mutável). */
export function passoCombate(s: GameState, dt: number, rng: Rng, eventos: EventoJogo[]): void {
  for (const id of IDS_HEROIS) s.recargas[id] = Math.max(0, s.recargas[id] - dt);
  for (const id of IDS_HEROIS) s.combate.deixas[id] = Math.max(0, s.combate.deixas[id] - dt);
  s.combate.sequenciaTempo = Math.max(0, s.combate.sequenciaTempo - dt);
  if (s.combate.sequenciaTempo <= 0) s.combate.sequencia = 0;

  s.combate.melodiaEspera = Math.max(0, s.combate.melodiaEspera - dt);

  if (temRefrao(s, 'unissono') && s.combate.espera <= 0 && s.combate.sumido <= 0) {
    s.refroes.unissono -= dt;
    if (s.refroes.unissono <= 0) {
      s.refroes.unissono += REFRAO_UNISSONO_A_CADA_S;
      golpeDoGrupo(s, REFRAO_UNISSONO_S, 'unissono', eventos);
      segurarVida(s);
      if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
    }
  }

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
      aplicarHabilidade(s, auto, forcaAutomatica(s), eventos);
      segurarVida(s);
      if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
      continue;
    }
    const chefe = c.chefeTempoRestante !== null;
    const relogio = (despertou(s, 'coro') ? REFRAO_RELOGIO : 1) * (tempoArrasta(s) ? TEMPO_ARRASTA_RELOGIO : 1);
    const dps = dpsEfetivo(s);
    let trecho = t;
    if (dps > 0 && temRefrao(s, 'cerco') && !cercado(s)) trecho = Math.min(trecho, (c.hp - c.hpMax / 2) / dps);
    for (const d of DURACOES) if (c[d] > 0) trecho = Math.min(trecho, c[d]);
    trecho = Math.min(trecho, ateMudarRegra(s));
    if ((s.arvoreEcos.ronda > 0 || temRefrao(s, 'semPlateia')) && c.quieto < RONDA_ESPERA_S) trecho = Math.min(trecho, RONDA_ESPERA_S - c.quieto);
    if (c.aviso > 0) trecho = Math.min(trecho, c.aviso);
    if (chefe) trecho = Math.min(trecho, (c.chefeTempoRestante as number) / relogio, s.camaras.luta || c.aviso > 0 || c.golpeEm <= 0 ? Infinity : c.golpeEm);
    const piso = pisoDaVida(s);
    const tempoMatar = dps > 0 && piso <= 0 ? c.hp / dps : Infinity;
    const venceu = tempoMatar <= trecho;
    if (venceu) trecho = tempoMatar;

    t -= trecho;
    c.quieto = Math.min(RONDA_ESPERA_S, c.quieto + trecho);
    if (RONDA_ESPERA_S - c.quieto < 1e-9) c.quieto = RONDA_ESPERA_S;
    for (const d of DURACOES) c[d] = gastar(c[d], trecho);
    if (venceu) {
      derrotarInimigo(s, rng, eventos);
      continue;
    }
    c.hp = Math.max(piso, c.hp - dps * trecho);
    passarRegra(s, trecho, eventos);
    if (chefe) c.chefeTempoRestante = gastar(c.chefeTempoRestante as number, trecho * relogio);
    if (c.aviso > 0) {
      c.aviso = gastar(c.aviso, trecho);
      if (c.aviso <= 0) acertarGolpe(s, eventos);
    } else if (chefe && !s.camaras.luta) {
      c.golpeEm = gastar(c.golpeEm, trecho);
      if (c.golpeEm <= 0 && c.sumido <= 0) {
        c.golpeEm = INTERVALO_GOLPE_S - AVISO_GOLPE_S;
        c.aviso = AVISO_GOLPE_S;
        c.golpesDados++;
        eventos.push({ tipo: 'golpeAnunciado' });
      }
    }
    if (chefe && (c.chefeTempoRestante as number) <= 0) falharChefe(s, eventos);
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
  if (estado.combate.espera > 0 || estado.combate.sumido > 0) return { estado, dano: 0, critico: false, eventos };
  const s = clonarEstado(estado);
  const c = s.combate;
  const folego = temRefrao(s, 'folegoPreso') && c.quieto >= REFRAO_FOLEGO_ESPERA_S;
  c.quieto = 0;
  if (ritmo === 'perfeito' && !responderAoGolpe(s, eventos)) return { estado: s, dano: 0, critico: false, eventos };
  const critico = ritmo === 'perfeito' || c.certeira > 0 || rng() < chanceCritico(s);
  let mult = critico ? MULT_CRITICO : 1;
  if (ritmo === 'perfeito') {
    mult = multAcerto(s) * (regiaoCompleta(s, 5) ? 1 + MEMORIA_BONUS_ACERTO : 1) * (1 + BONUS_SEQUENCIA * Math.min(c.sequencia, sequenciaMax(s)));
    if (temRefrao(s, 'doisTempos')) mult *= REFRAO_DOBRO_BATIDAS;
    c.sequencia += temRefrao(s, 'doisTempos') ? 2 : 1;
    c.sequenciaTempo = TEMPO_SEQUENCIA_S * (temRefrao(s, 'bis') ? 3 : 1);
    if (c.rufar > 0 && temClasse(s, 'capita')) c.rufar += CAPITA_POR_ACERTO_S;
    if (c.certeira > 0 && temClasse(s, 'solista')) {
      c.certeira += SOLISTA_POR_ACERTO_S;
      mult *= SOLISTA_ACERTO;
    }
    s.estatisticas.perfeitos++;
    s.estatisticas.melhorSequencia = Math.max(s.estatisticas.melhorSequencia, c.sequencia);
    interromperGolpe(s, eventos);
    aliviarCalor(c, 'perfeito');
  } else if (ritmo === 'cedo') {
    c.sequencia = temRefrao(s, 'bis') ? Math.floor(c.sequencia / 2) : 0;
  }
  const antes = estado.combate.sequencia;
  /** A sequência passou por um múltiplo de `n` (com Dois tempos ela anda de dois em dois). */
  const completou = (n: number) => ritmo === 'perfeito' && Math.floor(c.sequencia / n) > Math.floor(antes / n);
  let dano = danoToque(s) * mult * multAlvo(s);
  if (s.arvoreEcos.notaCheia > 0 && completou(NOTA_CHEIA_A_CADA)) {
    const golpe = dpsEfetivo(s) * SEGUNDOS_NOTA_CHEIA;
    dano += golpe;
    eventos.push({ tipo: 'notaCheia', dano: golpe });
  }
  s.estatisticas.toques++;
  c.hp = Math.max(0, c.hp - dano);
  if (folego) golpeDoGrupo(s, REFRAO_FOLEGO_S, 'folegoPreso', eventos);
  if (despertou(s, 'compasso') && completou(REFRAO_REGENCIA_A_CADA)) golpeDoGrupo(s, REFRAO_REGENCIA_S, 'compasso', eventos);
  if (ritmo === 'perfeito') {
    if (temRefrao(s, 'contratempo')) adiantarHabilidades(s, REFRAO_CONTRATEMPO_S);
    if (temRefrao(s, 'moedaNoAnel')) {
      const ouro = ouroInimigo(s, s.andarAtual, false);
      ganharOuro(s, ouro);
      eventos.push({ tipo: 'moedaNoAnel', ouro });
    }
    const limite = c.hpMax * (c.chefeTempoRestante !== null ? REFRAO_ULTIMA_CHEFE : REFRAO_ULTIMA);
    if (temRefrao(s, 'ultimaNota') && c.hp > 0 && c.hp <= limite && !s.camaras.luta) {
      eventos.push({ tipo: 'golpeDeRefrao', id: 'ultimaNota', dano: c.hp });
      c.hp = 0;
    }
  }
  segurarVida(s);
  if (c.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, dano, critico, eventos };
}

/** Usa a habilidade de um herói pela mão do jogador (força total). */
export function usarHabilidade(estado: GameState, id: HeroiId, rng: Rng = Math.random, noCompasso = false): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  if (!podeUsarHabilidade(estado, id)) return { estado, eventos };
  const s = clonarEstado(estado);
  aplicarHabilidade(s, id, temRefrao(s, 'semEnsaio') ? REFRAO_ENSAIO_MANUAL : 1, eventos, noCompasso);
  cobrirGrupo(s);
  segurarVida(s);
  if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  return { estado: s, eventos };
}

/** Toca um dos sinos do Céu Partido. A melodia completa fere o inimigo e corta o golpe anunciado. */
export function tocarSino(estado: GameState, sino: number, rng: Rng = Math.random): { estado: GameState; eventos: EventoJogo[] } {
  const eventos: EventoJogo[] = [];
  const s = clonarEstado(estado);
  const segundos = tocarNota(s, sino, rng, eventos);
  if (eventos.length === 0) return { estado, eventos };
  if (segundos > 0) {
    interromperGolpe(s, eventos);
    const dano = dpsEfetivo(s) * segundos;
    s.combate.hp = Math.max(0, s.combate.hp - dano);
    eventos.push({ tipo: 'melodia', dano });
    if (s.combate.hp <= 0) derrotarInimigo(s, rng, eventos);
  }
  return { estado: s, eventos };
}

export function alternarAutoSubir(estado: GameState): GameState {
  if (estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.combate.autoSubir = !s.combate.autoSubir;
  if (s.combate.autoSubir && andarLimpo(s) && !ehAndarChefe(s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
    iniciarInimigo(s);
  }
  return s;
}

/** Liga o auto-subir e, se o andar já foi limpo, vai direto para o próximo (o chefe). */
export function desafiarChefe(estado: GameState): GameState {
  if (estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.combate.autoSubir = true;
  if (andarLimpo(s) && !ehAndarChefe(s.andarAtual)) {
    irParaAndar(s, s.andarAtual + 1, []);
  }
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}

/** Navega entre andares já alcançados. Descer desliga o auto-subir. */
export function mudarAndar(estado: GameState, delta: number): GameState {
  const alvo = Math.min(estado.andarMax, Math.max(1, estado.andarAtual + delta));
  if (alvo === estado.andarAtual || estado.camaras.luta) return estado;
  const s = clonarEstado(estado);
  s.andarAtual = alvo;
  s.monstrosNoAndar = alvo < s.andarMax ? monstrosPorAndar(s) : 0;
  if (delta < 0) s.combate.autoSubir = false;
  s.combate.espera = 0;
  iniciarInimigo(s);
  return s;
}
