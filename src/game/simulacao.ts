// Simulação headless de um jogador "razoável", usada para balancear o jogo (fase 9).
import { calcularOuroPorSegundo, comprarConstrucao, ofertaConstrucao, producaoBase } from './acampamento';
import { compassoAtivo } from './compasso';
import { desafiarChefe, tocarInimigo, tocarSino } from './combate';
import { CONSTRUCOES } from './data/construcoes';
import { HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { calcularDPS, comprarNiveisHeroi, ofertaHeroi } from './herois';
import { desmontarRaridade, diferencaAoEquipar, equipar } from './itens';
import { recolherMemoria } from './memorias';
import { hpMonstro, ouroInimigo } from './monstros';
import { multOuroGlobal } from './multiplicadores';
import { prestigiar } from './prestigio';
import { tick } from './tick';
import type { GameState, HeroiId } from './types';

export interface OpcoesSimulacao {
  toquesPorSegundo: number;
  /** Segundos entre um acerto no compasso e outro (sem valor = nunca acerta). */
  compassoS?: number;
  /** Recolhe as memórias e toca um sino certo por segundo no Céu Partido. */
  explora?: boolean;
  /** Liga as habilidades no automático. */
  habilidades?: boolean;
  segundosMax: number;
  marcos: number[]; // andares cujo tempo queremos medir
  pararNoAndar?: number;
  semente?: number;
}

export interface ResultadoSimulacao {
  tempos: Record<number, number | null>; // andar → segundos (null = não alcançou)
  andarFinal: number;
  segundos: number;
  estado: GameState;
}

function rngComSemente(semente: number): () => number {
  let x = semente || 1;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

/** Renda estimada de combate por segundo no andar atual. */
function rendaCombate(s: GameState): number {
  const dps = calcularDPS(s);
  if (dps <= 0) return 0;
  const tempoAbate = hpMonstro(s.andarAtual) / dps + 0.25;
  return ouroInimigo(s, s.andarAtual, false) / tempoAbate;
}

/** Faz a melhor compra pelo critério de "tempo de retorno". Retorna false se nada foi comprado. */
function comprarMelhor(s: GameState, travado: boolean): GameState | null {
  const renda = rendaCombate(s);
  const dps = calcularDPS(s);
  let melhor: { retorno: number; aplicar: () => GameState } | null = null;

  for (const h of HEROIS) {
    const o = ofertaHeroi(s, h.id, 1);
    if (o.quantidade <= 0) continue;
    const teste = structuredClone(s);
    teste.herois[h.id].nivel += 1;
    const ganhoRel = dps > 0 ? (calcularDPS(teste) - dps) / dps : 1;
    // DPS vale renda de combate e progresso; travado no chefe vale o dobro
    const ganho = Math.max(1e-9, renda * ganhoRel * (travado ? 3 : 1.5));
    const retorno = o.custo / ganho;
    if (!melhor || retorno < melhor.retorno) melhor = { retorno, aplicar: () => comprarNiveisHeroi(s, h.id as HeroiId, 1) };
  }
  for (const c of CONSTRUCOES) {
    const o = ofertaConstrucao(s, c.id, 1);
    const ganho = (producaoBase(c.id, s.construcoes[c.id] + 1) - producaoBase(c.id, s.construcoes[c.id])) * multOuroGlobal(s);
    const retorno = o.custo / Math.max(1e-9, ganho);
    if (!melhor || retorno < melhor.retorno) melhor = { retorno, aplicar: () => comprarConstrucao(s, c.id, 1) };
  }
  if (!melhor) return null;
  const novo = melhor.aplicar();
  return novo === s ? null : novo;
}

function equiparMelhores(s: GameState): GameState {
  let e = desmontarRaridade(s, 'comum');
  for (const item of [...e.inventario]) {
    let alvo: HeroiId | null = null;
    let melhorGanho = 0;
    for (const h of HEROIS) {
      if (e.herois[h.id].nivel <= 0) continue;
      const peso = item.slot === 'amuleto' ? 1 : h.danoBase * e.herois[h.id].nivel;
      const ganho = diferencaAoEquipar(e, item, h.id) * peso;
      if (ganho > melhorGanho) {
        melhorGanho = ganho;
        alvo = h.id;
      }
    }
    if (alvo) e = equipar(e, item.id, alvo);
  }
  return e;
}

/** Simula uma run a partir de um estado (passo de 1 s). */
export function simular(inicial: GameState, op: OpcoesSimulacao): ResultadoSimulacao {
  const rng = rngComSemente(op.semente ?? 42);
  let s = structuredClone(inicial);
  s.configuracoes.habilidadesAuto = op.habilidades ?? false;
  const tempos: Record<number, number | null> = {};
  for (const m of op.marcos) tempos[m] = s.andarMax >= m ? 0 : null;
  let falhouEm = -1;
  let dpsNaFalha = 0;
  let t = 0;
  for (; t < op.segundosMax; t++) {
    const r = tick(s, 1, rng);
    s = r.estado;
    for (let i = 0; i < op.toquesPorSegundo; i++) s = tocarInimigo(s, rng).estado;
    if (op.compassoS && t % op.compassoS === 0 && compassoAtivo(s)) s = tocarInimigo(s, rng, 'perfeito').estado;
    if (op.explora) {
      s = recolherMemoria(s).estado;
      const nota = s.combate.melodia[s.combate.melodiaFeitas];
      if (nota !== undefined) s = tocarSino(s, nota, rng).estado;
    }
    if (r.eventos.some((e) => e.tipo === 'chefeFalhou')) {
      falhouEm = t;
      dpsNaFalha = calcularDPS(s);
    }
    const travado = !s.combate.autoSubir;
    // gasta o ouro (algumas compras por segundo)
    for (let i = 0; i < 20; i++) {
      const n = comprarMelhor(s, travado);
      if (!n) break;
      s = n;
    }
    if (r.eventos.some((e) => e.tipo === 'drop')) s = equiparMelhores(s);
    // desafia o chefe de novo quando ficou bem mais forte ou depois de um tempo farmando
    if (travado && (calcularDPS(s) > dpsNaFalha * 1.6 || t - falhouEm > 120)) s = desafiarChefe(s);
    for (const m of op.marcos) if (tempos[m] === null && s.andarMax >= m) tempos[m] = t + 1;
    if (op.pararNoAndar && s.andarMax >= op.pararNoAndar) {
      t++;
      break;
    }
  }
  return { tempos, andarFinal: s.andarMax, segundos: t, estado: s };
}

/** Simula a 1ª run até `andarPrestigio` (ou o tempo máximo), ecoa e simula a 2ª run. */
export function simularDuasRuns(op: { toquesPorSegundo: number; segundosMax: number; andarPrestigio: number }) {
  const marcos = [10, 30, 50];
  const run1 = simular(criarEstadoInicial(0), { ...op, marcos, pararNoAndar: op.andarPrestigio });
  const aposEco = prestigiar(run1.estado, 0);
  const run2 = simular(aposEco, { ...op, marcos, pararNoAndar: op.andarPrestigio });
  return { run1, run2, ecos: aposEco.ecos, ouroPorSegundoFinal: calcularOuroPorSegundo(run1.estado) };
}
