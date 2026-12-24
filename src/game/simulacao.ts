// Simulação headless de um jogador "razoável", usada para balancear o jogo (fase 9).
import { calcularOuroPorSegundo, comprarAteMarco, comprarConstrucao } from './acampamento';
import { compassoAtivo } from './compasso';
import { desafiarChefe, escolherPorta, tocarInimigo, tocarSino } from './combate';
import { HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { calcularDPS, comprarNiveisHeroi } from './herois';
import { desmontarRaridade, diferencaAoEquipar, equipar } from './itens';
import { escolherRefrao } from './refroes';
import { recolherMemoria } from './memorias';
import { naEncruzilhada, portaPreferida } from './portas';
import { pedeSilencio } from './regras';
import { prestigiar } from './prestigio';
import { melhorCompra } from './sugestao';
import { tick } from './tick';
import type { EstiloId, GameState, HeroiId, TipoPorta } from './types';

export interface OpcoesSimulacao {
  toquesPorSegundo: number;
  /** Segundos entre um acerto no compasso e outro (sem valor = nunca acerta). */
  compassoS?: number;
  /** Recolhe as memórias e toca um sino certo por segundo no Céu Partido. */
  explora?: boolean;
  /** Liga as habilidades no automático. */
  habilidades?: boolean;
  /** Estilo de refrão que o jogo escolhe sozinho (sem valor = pega a primeira carta). */
  estilo?: EstiloId;
  /** Tipo de porta preferido nas encruzilhadas (sem valor = a primeira). */
  porta?: TipoPorta;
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

/** Compra o que o botão "Melhor compra" sugere. Retorna null se nada cabe no bolso. */
function comprarSugestao(s: GameState): GameState | null {
  const sug = melhorCompra(s);
  if (!sug?.podeComprar) return null;
  if (sug.tipo === 'heroi') return comprarNiveisHeroi(s, sug.id, 1);
  return sug.ateMarco ? comprarAteMarco(s, sug.id) : comprarConstrucao(s, sug.id, 1);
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
  s.refroes.sozinho = op.estilo ?? '';
  s.portas.sozinho = op.porta ?? '';
  const tempos: Record<number, number | null> = {};
  for (const m of op.marcos) tempos[m] = s.andarMax >= m ? 0 : null;
  let falhouEm = -1;
  let dpsNaFalha = 0;
  let t = 0;
  for (; t < op.segundosMax; t++) {
    const r = tick(s, 1, rng);
    s = r.estado;
    if (s.refroes.oferta.length > 0) s = escolherRefrao(s, s.refroes.oferta[0], rng).estado;
    if (naEncruzilhada(s)) s = escolherPorta(s, portaPreferida(s), rng).estado;
    for (let i = 0; i < op.toquesPorSegundo && !pedeSilencio(s); i++) s = tocarInimigo(s, rng).estado;
    if (op.compassoS && t % op.compassoS === 0 && compassoAtivo(s) && !pedeSilencio(s)) s = tocarInimigo(s, rng, 'perfeito').estado;
    if (op.explora) {
      s = recolherMemoria(s).estado;
      const nota = s.combate.melodia[s.combate.melodiaFeitas];
      if (nota !== undefined && !pedeSilencio(s)) s = tocarSino(s, nota, rng).estado;
    }
    if (r.eventos.some((e) => e.tipo === 'chefeFalhou')) {
      falhouEm = t;
      dpsNaFalha = calcularDPS(s);
    }
    const travado = !s.combate.autoSubir;
    // gasta o ouro (algumas compras por segundo)
    for (let i = 0; i < 20; i++) {
      const n = comprarSugestao(s);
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
