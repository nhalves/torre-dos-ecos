// Torre da semana: uma subida curta com grupo emprestado, sorteada pela data e igual para todo mundo.
import {
  SEMANA_ANDAR,
  SEMANA_CHAVES,
  SEMANA_CUSTO_EM_MONSTROS,
  SEMANA_HISTORICO,
  SEMANA_METAS,
  SEMANA_METAS_APERTO,
  SEMANA_METAS_BIBLIOTECA,
  SEMANA_NOVE_REGIOES,
  SEMANA_REFROES,
  SEMANA_SEGUNDOS_POR_MONSTRO,
  SEMANA_TENTATIVA_S,
  SEMANA_VIAGENS,
} from './config';
import { iniciarInimigo } from './combate';
import { CLASSES } from './data/classes';
import { DUETOS } from './data/duetos';
import { HEROI_POR_ID, IDS_HEROIS } from './data/herois';
import { ESTILOS, REFROES } from './data/refroes';
import { RELIQUIAS } from './data/reliquias';
import { CONDICAO_POR_ID, CONDICOES } from './data/semana';
import { TEMAS } from './data/temas';
import { temCondicao } from './condicoes';
import { criarEstadoInicial, clonarEstado } from './estado';
import { fragmentosDaViagem } from './expedicoes';
import { calcularDPS, custoNivelHeroi } from './herois';
import { gerarItem, receberItem } from './itens';
import { valorComFolga } from './folga';
import { hpMonstro, ouroBaseInimigo } from './monstros';
import { embaralhar, sorteioDe, umDe } from './sorteio';
import type { ClasseId, CondicaoId, DuetoId, EventoJogo, GameState, HeroiId, RefraoId, ReliquiaId, SemanaJogada } from './types';

const DIA_MS = 86_400_000;
const SEMANA_MS = 7 * DIA_MS;
/** A semana vira na segunda, à meia-noite de Brasília, no mesmo instante para todo mundo. 5/1/1970 foi uma segunda. */
const PRIMEIRA_SEGUNDA_MS = 4 * DIA_MS + 3 * 3_600_000;

export function semanaDe(agora: number): number {
  return Math.max(0, Math.floor((agora - PRIMEIRA_SEGUNDA_MS) / SEMANA_MS));
}

/** Quando a semana começa, em milissegundos. */
export const inicioDaSemana = (semana: number): number => PRIMEIRA_SEGUNDA_MS + semana * SEMANA_MS;

export function semanaLiberada(s: GameState): boolean {
  return Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= SEMANA_ANDAR;
}

export interface TorreDaSemana {
  semana: number;
  regiao: number;
  andar: number; // onde a tentativa começa
  aperto: CondicaoId;
  ajuda: CondicaoId;
  herois: HeroiId[];
  classes: Record<HeroiId, ClasseId>;
  reliquias: ReliquiaId[];
  duetos: DuetoId[];
  refroes: RefraoId[]; // já escolhidos no começo
  metas: number[]; // andares
}

/** Relíquias que não funcionam em uma subida curta com grupo emprestado. */
const FORA_DA_SEMANA: ReliquiaId[] = ['sapato', 'pedra', 'mala', 'rolha'];
const DE_QUEM: Partial<Record<ReliquiaId, HeroiId>> = { caco: 'lucia', palheta: 'ravi', terco: 'tome', talabarte: 'bruna', luva: 'kira', bocal: 'icaro' };

const prontas = new Map<number, TorreDaSemana>();

/**
 * Cada bloco de semanas passa uma vez por cada região; as duas primeiras são curtas demais.
 * O bloco antigo tinha seis e fica como era: o histórico e os códigos dos amigos dependem dele.
 */
function regiaoDaSemana(semana: number): number {
  const nova = semana >= SEMANA_NOVE_REGIOES;
  const lista = nova ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 7];
  const n = nova ? semana - SEMANA_NOVE_REGIOES : semana;
  const bloco = Math.floor(n / lista.length);
  const ordem = (b: number) => embaralhar(lista, sorteioDe(`regioes-${nova ? 'novas-' : ''}${b}`));
  const regioes = ordem(bloco);
  // o Dia Seguinte estreia na primeira semana dele
  if (nova && bloco === 0) regioes.sort((a, b) => Number(b === 8) - Number(a === 8));
  // a virada de bloco não repete a região da semana passada
  if (bloco > 0 && ordem(bloco - 1)[lista.length - 1] === regioes[0]) [regioes[0], regioes[1]] = [regioes[1], regioes[0]];
  return regioes[n % lista.length];
}

/** As regras de uma semana. Depende só do número dela. */
export function torreDaSemana(semana: number): TorreDaSemana {
  const pronta = prontas.get(semana);
  if (pronta) return pronta;
  const rng = sorteioDe(`torre-da-semana-${semana}`);
  const regiao = regiaoDaSemana(semana);
  const aperto = umDe(CONDICOES.filter((c) => c.tipo === 'aperto'), rng).id;
  const ajuda = umDe(CONDICOES.filter((c) => c.tipo === 'ajuda'), rng).id;
  const chamados = aperto === 'trio' ? embaralhar(IDS_HEROIS, rng).slice(0, 3) : IDS_HEROIS;
  const herois = IDS_HEROIS.filter((id) => chamados.includes(id));
  const classes = {} as Record<HeroiId, ClasseId>;
  for (const id of IDS_HEROIS) classes[id] = umDe(CLASSES.filter((c) => c.heroi === id), rng).id;
  const reliquias = embaralhar(RELIQUIAS, rng)
    .map((r) => r.id)
    .filter((id) => !FORA_DA_SEMANA.includes(id) && (!DE_QUEM[id] || herois.includes(DE_QUEM[id])))
    .slice(0, 3);
  const duetos: DuetoId[] = [];
  for (const d of embaralhar(DUETOS, rng)) {
    const livre = d.par.every((h) => herois.includes(h)) && !DUETOS.some((x) => duetos.includes(x.id) && x.par.some((h) => d.par.includes(h)));
    if (livre && duetos.length < 2) duetos.push(d.id);
  }
  const estilo = umDe(ESTILOS, rng).id;
  const refroes = ajuda === 'ensaiado' ? embaralhar(REFROES.filter((r) => r.estilo === estilo && r.id !== 'ecoFiel'), rng).slice(0, 2).map((r) => r.id) : [];
  const andar = TEMAS[regiao - 1].ate + 1;
  const facilita = (aperto === 'couro' || aperto === 'trio' ? SEMANA_METAS_APERTO : 1) * (regiao === 2 ? SEMANA_METAS_BIBLIOTECA : 1);
  const torre: TorreDaSemana = { semana, regiao, andar, aperto, ajuda, herois, classes, reliquias, duetos, refroes, metas: SEMANA_METAS.map((m) => andar + Math.round(m * facilita)) };
  prontas.set(semana, torre);
  return torre;
}

export const nomeDaTorre = (t: TorreDaSemana): string => TEMAS[t.regiao].nome;

/** O melhor resultado desta semana, ou um em branco. */
export function semanaAtual(s: GameState, semana: number): SemanaJogada {
  const { semana: j } = s.praca;
  return j.semana === semana ? j : { semana, melhor: 0, metas: 0, tentativas: 0 };
}

/**
 * O estado de uma tentativa: uma subida inteira à parte, com heróis, classes, relíquias e duetos da semana.
 * Do jogo de verdade vêm só as configurações, então quem começou ontem e quem joga há meses sobem iguais.
 */
export function criarTentativa(principal: GameState, semana: number, agora: number = Date.now()): GameState {
  const t = torreDaSemana(semana);
  const s = criarEstadoInicial(agora);
  s.configuracoes = structuredClone(principal.configuracoes);
  s.conviteInstalar = true;
  s.andarAtual = s.andarMax = t.andar;
  // os níveis são os que alguns monstros deste andar pagariam; a força empresta o que falta para a luta começar justa
  const bolso = valorComFolga(ouroBaseInimigo(t.andar, false), SEMANA_CUSTO_EM_MONSTROS);
  for (const id of IDS_HEROIS) {
    s.herois[id].nivel = 0;
    if (!t.herois.includes(id)) continue;
    let nivel = 1;
    while (custoNivelHeroi(id, nivel) <= bolso) nivel++;
    // abaixo do nível 10 não há habilidade
    s.herois[id].nivel = Math.max(10, nivel);
    s.classes.caminho[id] = t.classes[id];
    s.classes.trocou[id] = true;
  }
  s.duetos = [...t.duetos];
  s.reliquias.achadas = [...t.reliquias];
  s.reliquias.usando = [...t.reliquias];
  s.refroes.meus = [...t.refroes];
  s.refroes.conhecidos = [...t.refroes];
  s.refroes.estreia = false;
  s.refroes.sozinho = principal.refroes.sozinho;
  s.estatisticas.andarMaxHistorico = t.andar;
  s.tentativa = { semana, resta: SEMANA_TENTATIVA_S, forca: 1, condicoes: [t.aperto, t.ajuda], de: t.andar };
  s.tentativa.forca = hpMonstro(t.andar) / SEMANA_SEGUNDOS_POR_MONSTRO / Math.max(1e-300, calcularDPS(s));
  iniciarInimigo(s, sorteioDe(`primeiro-${semana}`));
  return s;
}

/** Andares desta tentativa que trazem um refrão. Os já ensaiados contam no primeiro andar e as escolhas vêm cedo do mesmo jeito. */
export function refroesDaTentativa(s: GameState): number[] {
  const de = s.tentativa?.de ?? 1;
  const andares = temCondicao(s, 'ensaiado') ? [0, 0, ...SEMANA_REFROES.slice(0, -2)] : SEMANA_REFROES;
  return andares.map((a) => de + a);
}

/** Gasta o relógio da tentativa e avisa quando acaba (rascunho mutável). */
export function passarTentativa(s: GameState, dt: number, eventos: EventoJogo[]): void {
  const t = s.tentativa;
  if (!t || t.resta <= 0) return;
  t.resta = t.resta - dt > 1e-9 ? t.resta - dt : 0;
  if (t.resta <= 0) eventos.push({ tipo: 'tentativaAcabou' });
}

/** Fragmentos da primeira meta: o mesmo que algumas viagens longas. */
export function fragmentosDaSemana(s: GameState): number {
  return fragmentosDaViagem(s, 'vilas', 'bruna') * SEMANA_VIAGENS;
}

/**
 * Leva o resultado de uma tentativa para o jogo de verdade. Cada meta paga uma vez por semana.
 * Vale o andar alcançado mesmo se a pessoa saiu no meio.
 */
export function guardarTentativa(principal: GameState, tentativa: GameState, rng: () => number = Math.random): { estado: GameState; eventos: EventoJogo[]; metasNovas: number; recorde: boolean } {
  const eventos: EventoJogo[] = [];
  const t = tentativa.tentativa;
  if (!t) return { estado: principal, eventos, metasNovas: 0, recorde: false };
  const s = clonarEstado(principal);
  const antes = semanaAtual(s, t.semana);
  const andar = tentativa.andarMax;
  const metas = torreDaSemana(t.semana).metas.filter((m) => andar >= m).length;
  const jogada: SemanaJogada = { semana: t.semana, melhor: Math.max(antes.melhor, andar), metas: Math.max(antes.metas, metas), tentativas: antes.tentativas + 1 };
  for (let i = antes.metas; i < jogada.metas; i++) pagarMeta(s, i, rng, eventos);
  if (s.praca.semana.semana !== t.semana && s.praca.semana.tentativas > 0) s.praca.historico = [s.praca.semana, ...s.praca.historico].slice(0, SEMANA_HISTORICO);
  s.praca.semana = jogada;
  return { estado: s, eventos, metasNovas: jogada.metas - antes.metas, recorde: andar > antes.melhor };
}

function pagarMeta(s: GameState, meta: number, rng: () => number, eventos: EventoJogo[]): void {
  if (meta === 0) s.fragmentos += fragmentosDaSemana(s);
  else if (meta === 1) s.camaras.chaves += SEMANA_CHAVES;
  else receberItem(s, gerarItem(s, Math.max(s.andarMax, s.estatisticas.andarMaxHistorico), true, rng, 'lendario'), eventos, true);
}

/** Quem o grupo emprestado inclui, na ordem de sempre, para mostrar na praça. */
export const grupoDaSemana = (t: TorreDaSemana) => t.herois.map((id) => ({ heroi: HEROI_POR_ID[id], classe: t.classes[id] }));

export const condicoesDaSemana = (t: TorreDaSemana) => [CONDICAO_POR_ID[t.aperto], CONDICAO_POR_ID[t.ajuda]];
