// A regra própria de cada região. Funções puras sobre o rascunho mutável do combate.
import {
  ALIVIO_CALOR_HABILIDADE,
  ALIVIO_CALOR_PERFEITO,
  AVISO_GOLPE_S,
  CALOR_MAX,
  CALOR_PENALIDADE,
  CALOR_POR_S,
  EXPOSTO_S,
  INTERVALO_SUMIR_S,
  MELODIA_ESPERA_S,
  MELODIA_NOTAS,
  MULT_EXPOSTO,
  PRIMEIRO_SUMICO_S,
  SEGUNDOS_MELODIA,
  SINOS_MELODIA,
  SUMIDO_S,
} from './config';
import { HABILIDADES } from './data/habilidades';
import { TEMAS, type RegraId } from './data/temas';
import { chefeDoAndar, temaDoAndar } from './monstros';
import type { Combate, EventoJogo, GameState, GolpeId, HeroiId } from './types';

export function regraDoAndar(andar: number): RegraId | null {
  return TEMAS[temaDoAndar(andar).indice].regra?.id ?? null;
}

/** A regra que vale na luta de agora: dentro de uma câmara, nenhuma. */
export function regraAtual(s: GameState): RegraId | null {
  return s.camaras.luta ? null : regraDoAndar(s.andarAtual);
}

/** Zera o que pertence à luta anterior. A melodia continua de um monstro para o outro. */
export function prepararRegra(s: GameState): void {
  const c = s.combate;
  c.sumido = 0;
  c.exposto = 0;
  c.sumirEm = PRIMEIRO_SUMICO_S;
  c.calor = 0;
  c.copiando = '';
}

/** Quanto a regra da região muda o dano recebido pelo inimigo. */
export function multRegra(c: Combate): number {
  if (c.sumido > 0) return 0;
  return (c.exposto > 0 ? MULT_EXPOSTO : 1) * (1 - CALOR_PENALIDADE * nivelCalor(c));
}

export function nivelCalor(c: Combate): number {
  return Math.min(CALOR_MAX, Math.floor(c.calor + 1e-9));
}

/** Segundos até a regra mudar o dano: a simulação para exatamente ali. */
export function ateMudarRegra(s: GameState): number {
  const c = s.combate;
  const regra = regraAtual(s);
  if (regra === 'sumir') {
    if (c.sumido > 0) return c.sumido;
    if (c.exposto > 0) return c.exposto;
    return c.aviso > 0 ? Infinity : c.sumirEm;
  }
  if (regra === 'calor' && nivelCalor(c) < CALOR_MAX) return Math.max(1e-6, (nivelCalor(c) + 1 - c.calor) / CALOR_POR_S);
  return Infinity;
}

/** Passa o tempo da regra. Quem chama garante que `dt` não atravessa uma mudança. */
export function passarRegra(s: GameState, dt: number, eventos: EventoJogo[]): void {
  const c = s.combate;
  const resta = (v: number) => (v - dt > 1e-9 ? v - dt : 0);
  const regra = regraAtual(s);
  if (regra === 'calor') c.calor = Math.min(CALOR_MAX, c.calor + dt * CALOR_POR_S);
  if (regra !== 'sumir') return;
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
  if (regraAtual(s) !== 'copiar' || c.hp <= 0 || c.aviso > 0 || c.atordoado > 0) return;
  c.copiando = id;
  c.aviso = AVISO_GOLPE_S;
  eventos.push({ tipo: 'golpeAnunciado' });
}

const COPIA: Record<HeroiId, GolpeId> = { bruna: 'cura', ravi: 'cura', icaro: 'cura', lucia: 'escudo', kira: 'escudo', tome: 'engolir' };

/** O golpe que está anunciado agora: do chefe ou uma cópia. */
export function golpeAtual(s: GameState): { golpe: GolpeId; nome: string } {
  const id = s.combate.copiando;
  if (id) return { golpe: COPIA[id], nome: `Copiando ${HABILIDADES[id].nome}` };
  const def = chefeDoAndar(s.andarAtual);
  const lista = def.golpes ?? [{ golpe: def.golpe, golpeNome: def.golpeNome }];
  const g = lista[s.combate.golpesDados % lista.length];
  return { golpe: g.golpe, nome: g.golpeNome };
}

export function novaMelodia(rng: () => number): number[] {
  return Array.from({ length: MELODIA_NOTAS }, () => Math.min(SINOS_MELODIA - 1, Math.floor(rng() * SINOS_MELODIA)));
}

/**
 * Céu Partido: um toque em um dos sinos. Na ordem certa, a melodia avança e, completa,
 * devolve o dano que o grupo faria em alguns segundos. Retorna esse valor de tempo (0 = não completou).
 */
export function tocarNota(s: GameState, sino: number, rng: () => number, eventos: EventoJogo[]): number {
  const c = s.combate;
  if (regraAtual(s) !== 'melodia' || c.melodiaEspera > 0 || c.melodia.length !== MELODIA_NOTAS) return 0;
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
