// A regra própria de cada região. Funções puras sobre o rascunho mutável do combate.
import {
  ACORDADO_S,
  ALIVIO_CALOR_HABILIDADE,
  ALIVIO_CALOR_PERFEITO,
  ANDARES_POR_PAR,
  AVISO_GOLPE_S,
  CALOR_MAX,
  CALOR_PENALIDADE,
  CALOR_POR_S,
  EXPOSTO_S,
  INTERVALO_SUMIR_S,
  MARE_FASE_S,
  MELODIA_ESPERA_S,
  MELODIA_NOTAS,
  MULT_EXPOSTO,
  PRIMEIRO_SUMICO_S,
  SEGUNDOS_MELODIA,
  SONO_MULT,
  SINOS_MELODIA,
  SUMIDO_S,
  TEMPO_FASE_S,
} from './config';
import { HABILIDADES } from './data/habilidades';
import { GOLPES_DE_RIVAL, PARES_DO_AVESSO, TEMAS, type ChefeDef, type RegraId } from './data/temas';
import { multMania } from './manias';
import { chefeDoAndar, temaDoAndar } from './monstros';
import { musicaToca } from './pauta';
import { reflexosSoltos } from './reflexos';
import { naEncruzilhada, naPorta } from './portas';
import { perguntasDaLuta } from './teatro';
import type { Combate, EventoJogo, GameState, GolpeId, HeroiId } from './types';

/** Nenhuma no Porão, uma em cada região e duas no Avesso. */
export function regrasDoAndar(andar: number): readonly RegraId[] {
  const { indice } = temaDoAndar(andar);
  const id = TEMAS[indice].regra?.id;
  if (!id) return [];
  if (id !== 'pares') return [id];
  const par = Math.floor((andar - TEMAS[indice - 1].ate - 1) / ANDARES_POR_PAR);
  return PARES_DO_AVESSO[par % PARES_DO_AVESSO.length];
}

/** As que valem na luta de agora: nenhuma dentro de uma câmara, no Poço das vozes, com um monstro de mania, com um chefe do teatro que pergunta ou diante de uma encruzilhada. */
export function regrasDeAgora(s: GameState): readonly RegraId[] {
  return s.camaras.luta || s.combate.mania !== '' || naPorta(s, 'poco') || naEncruzilhada(s) || perguntasDaLuta(s).length > 0 ? [] : regrasDoAndar(s.andarAtual);
}

export function temRegra(s: GameState, regra: RegraId): boolean {
  return regrasDeAgora(s).includes(regra);
}

// ---------- O tempo e a maré: ciclos de duas fases que não param entre um monstro e outro ----------

export const tempoCorre = (s: GameState): boolean => temRegra(s, 'tempo') && s.combate.tempo < TEMPO_FASE_S;
export const tempoArrasta = (s: GameState): boolean => temRegra(s, 'tempo') && s.combate.tempo >= TEMPO_FASE_S;
export const mareCheia = (s: GameState): boolean => s.combate.mare < MARE_FASE_S;

const DA_MARE_CHEIA: readonly HeroiId[] = ['ravi', 'lucia', 'icaro'];

/** A maré de agora está do lado deste herói. */
export function naMare(s: GameState, id: HeroiId): boolean {
  return temRegra(s, 'mare') && DA_MARE_CHEIA.includes(id) === mareCheia(s);
}

const ateVirar = (v: number, fase: number) => (v < fase ? fase - v : 2 * fase - v);

/** Anda no ciclo e avisa se a fase virou. */
function andarCiclo(v: number, fase: number, dt: number): { v: number; virou: boolean } {
  const n = v + dt;
  if (v < fase && n >= fase - 1e-9) return { v: fase, virou: true };
  if (n >= 2 * fase - 1e-9) return { v: 0, virou: true };
  return { v: n, virou: false };
}

/** Zera o que pertence à luta anterior. A melodia continua de um monstro para o outro. */
export function prepararRegra(s: GameState): void {
  const c = s.combate;
  c.sumido = 0;
  c.exposto = 0;
  c.sumirEm = PRIMEIRO_SUMICO_S;
  c.calor = 0;
  c.acordado = 0;
  c.copiando = '';
}

/** Dia Seguinte: quem está na frente dorme em pé até alguém tocar fora do anel. */
export const cochilando = (s: GameState): boolean => temRegra(s, 'sono') && s.combate.acordado <= 0;

export const multSono = (s: GameState): number => (cochilando(s) ? SONO_MULT : 1);

/** Um toque que não caiu no anel (rascunho mutável). */
export function acordar(s: GameState, eventos: EventoJogo[]): void {
  if (!temRegra(s, 'sono')) return;
  if (s.combate.acordado <= 0) eventos.push({ tipo: 'acordou' });
  s.combate.acordado = ACORDADO_S;
}

/** Quanto a regra da região muda o dano recebido pelo inimigo. */
export function multRegra(c: Combate): number {
  if (c.sumido > 0) return 0;
  return multMania(c) * (c.exposto > 0 ? MULT_EXPOSTO : 1) * (1 - CALOR_PENALIDADE * nivelCalor(c));
}

export function nivelCalor(c: Combate): number {
  return Math.min(CALOR_MAX, Math.floor(c.calor + 1e-9));
}

/** Segundos até a regra mudar o dano: a simulação para exatamente ali. */
export function ateMudarRegra(s: GameState): number {
  const c = s.combate;
  let t = c.maniaResta > 0 ? c.maniaResta : Infinity;
  for (const regra of regrasDeAgora(s)) {
    if (regra === 'sumir') t = Math.min(t, c.sumido > 0 ? c.sumido : c.exposto > 0 ? c.exposto : c.aviso > 0 ? Infinity : c.sumirEm);
    else if (regra === 'calor' && nivelCalor(c) < CALOR_MAX) t = Math.min(t, Math.max(1e-6, (nivelCalor(c) + 1 - c.calor) / CALOR_POR_S));
    else if (regra === 'tempo') t = Math.min(t, ateVirar(c.tempo, TEMPO_FASE_S));
    else if (regra === 'sono' && c.acordado > 0) t = Math.min(t, c.acordado);
    else if (regra === 'mare') t = Math.min(t, ateVirar(c.mare, MARE_FASE_S));
  }
  return t;
}

/** Passa o tempo das regras. Quem chama garante que `dt` não atravessa uma mudança. */
export function passarRegra(s: GameState, dt: number, eventos: EventoJogo[]): void {
  const c = s.combate;
  for (const regra of regrasDeAgora(s)) {
    if (regra === 'calor') c.calor = Math.min(CALOR_MAX, c.calor + dt * CALOR_POR_S);
    else if (regra === 'sono') c.acordado = c.acordado - dt > 1e-9 ? c.acordado - dt : 0;
    else if (regra === 'sumir') passarSumico(c, dt, eventos);
    else if (regra === 'tempo') {
      const r = andarCiclo(c.tempo, TEMPO_FASE_S, dt);
      c.tempo = r.v;
      if (r.virou) eventos.push({ tipo: 'tempoMudou', corre: r.v < TEMPO_FASE_S });
    } else if (regra === 'mare') {
      const r = andarCiclo(c.mare, MARE_FASE_S, dt);
      c.mare = r.v;
      if (r.virou) eventos.push({ tipo: 'mareMudou', cheia: r.v < MARE_FASE_S });
    }
  }
}

function passarSumico(c: Combate, dt: number, eventos: EventoJogo[]): void {
  const resta = (v: number) => (v - dt > 1e-9 ? v - dt : 0);
  if (c.sumido > 0) {
    c.sumido = resta(c.sumido);
    if (c.sumido > 0) return;
    c.exposto = EXPOSTO_S;
    eventos.push({ tipo: 'reapareceu' });
  } else if (c.exposto > 0) {
    c.exposto = resta(c.exposto);
    if (c.exposto <= 0) c.sumirEm = INTERVALO_SUMIR_S;
  } else if (c.aviso <= 0) {
    // durante o aviso de um golpe ninguém some: precisa dar para interromper
    c.sumirEm = resta(c.sumirEm);
    if (c.sumirEm > 0) return;
    c.sumido = SUMIDO_S;
    eventos.push({ tipo: 'sumiu' });
  }
}

/** Acertar o compasso e usar habilidades baixa o calor da Forja. */
export function aliviarCalor(c: Combate, causa: 'perfeito' | 'habilidade'): void {
  c.calor = Math.max(0, c.calor - (causa === 'perfeito' ? ALIVIO_CALOR_PERFEITO : ALIVIO_CALOR_HABILIDADE));
}

/** Biblioteca: o inimigo começa a copiar a habilidade que acabou de ver. */
export function comecarCopia(s: GameState, id: HeroiId, eventos: EventoJogo[]): void {
  const c = s.combate;
  if (!temRegra(s, 'copiar') || c.hp <= 0 || c.aviso > 0 || c.atordoado > 0) return;
  c.copiando = id;
  c.aviso = AVISO_GOLPE_S;
  eventos.push({ tipo: 'golpeAnunciado' });
}

const COPIA: Record<HeroiId, GolpeId> = { bruna: 'cura', ravi: 'cura', icaro: 'cura', lucia: 'escudo', kira: 'escudo', tome: 'engolir' };

function golpeDeRival(andar: number, deles: { golpe: GolpeId }[]) {
  const outros = GOLPES_DE_RIVAL.filter((g) => !deles.some((d) => d.golpe === g.golpe));
  return outros.length > 0 ? outros[Math.floor(andar / 10) % outros.length] : GOLPES_DE_RIVAL[0];
}

/** O golpe próprio de um guardião que está em andamento, ou null. */
export function feiticoAtual(s: GameState): GolpeId | null {
  return s.combate.feitico > 0 && !s.camaras.luta ? chefeDoAndar(s.andarAtual, reflexosSoltos(s), musicaToca(s)).golpe : null;
}

/** O golpe que está anunciado agora: do chefe ou uma cópia. */
export function golpeAtual(s: GameState): { golpe: GolpeId; nome: string; quieto: boolean } {
  const id = s.combate.copiando;
  if (id) return { golpe: COPIA[id], nome: `Copiando ${HABILIDADES[id].nome}`, quieto: false };
  const def = chefeDoAndar(s.andarAtual, reflexosSoltos(s), musicaToca(s));
  const deles = def.golpes ?? [{ golpe: def.golpe, golpeNome: def.golpeNome, quieto: false }];
  const lista: NonNullable<ChefeDef['golpes']> = naPorta(s, 'rivais') ? [...deles, golpeDeRival(s.andarAtual, deles)] : deles;
  const g = lista[s.combate.golpesDados % lista.length];
  return { golpe: g.golpe, nome: g.golpeNome, quieto: g.quieto === true };
}

/** O golpe anunciado pede o contrário de sempre: não tocar em nada até ele passar. */
export const pedeSilencio = (s: GameState): boolean => s.combate.aviso > 0 && golpeAtual(s).quieto;

export function novaMelodia(rng: () => number): number[] {
  return Array.from({ length: MELODIA_NOTAS }, () => Math.min(SINOS_MELODIA - 1, Math.floor(rng() * SINOS_MELODIA)));
}

/**
 * Céu Partido: um toque em um dos sinos. Na ordem certa, a melodia avança e, completa,
 * devolve o dano que o grupo faria em alguns segundos. Retorna esse valor de tempo (0 = não completou).
 */
export function tocarNota(s: GameState, sino: number, rng: () => number, eventos: EventoJogo[]): number {
  const c = s.combate;
  if (!temRegra(s, 'melodia') || c.melodiaEspera > 0 || c.melodia.length !== MELODIA_NOTAS) return 0;
  if (c.melodia[c.melodiaFeitas] !== sino) {
    // errar já conta como primeira nota, se servir
    c.melodiaFeitas = c.melodia[0] === sino ? 1 : 0;
    eventos.push({ tipo: 'nota', sino, certa: false });
    return 0;
  }
  c.melodiaFeitas++;
  eventos.push({ tipo: 'nota', sino, certa: true });
  if (c.melodiaFeitas < MELODIA_NOTAS) return 0;
  c.melodia = novaMelodia(rng);
  c.melodiaFeitas = 0;
  c.melodiaEspera = MELODIA_ESPERA_S;
  s.estatisticas.melodias++;
  return SEGUNDOS_MELODIA;
}
