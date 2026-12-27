import {
  ANEL_ACERTOS,
  ANEL_ECOS_MAX,
  ANDAR_PRESTIGIO,
  ANDARES_SALTO,
  ESPERA_MAX,
  ESPERA_POR_HORA,
  MEMORIA_BONUS_ECOS,
  OURO_HERANCA_BASE,
  OURO_INICIAL,
  PREMIO_PRIMEIRA,
  PRESTIGIO_ANDAR_DESCONTO,
  PRESTIGIO_DIVISOR,
  PRESTIGIO_EXPOENTE,
  PRIMEIRO_SINO_ECOS,
  SINO_BOA_HORA_S,
} from './config';
import { sairDaCamara } from './camaras';
import { iniciarInimigo } from './combate';
import { entrarDireto } from './entrada';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado, combateInicial, construcoesIniciais, recargasIniciais } from './estado';
import { ehAndarChefe } from './monstros';
import { multEcos } from './multiplicadores';
import { emExpedicao, receberNoRascunho } from './expedicoes';
import { calcularDPS } from './herois';
import { multEcosDoBronze } from './metal';
import { recomecarPortas } from './portas';
import { recomecarRefroes } from './refroes';
import { recomecarReliquias } from './reliquias';
import { regiaoCompleta } from './memorias';
import { recomecarToada } from './toadas';
import { finalVisto, proximaMeta } from './desafios';
import { falaDoSino } from './sinos';
import type { DesafioId, EventoJogo, GameState } from './types';

export function prestigioLiberado(s: GameState): boolean {
  return s.andarMax >= ANDAR_PRESTIGIO && !s.tentativa;
}

/** Ecos ganhos: piso(((andarMáx − 20) / 5) ^ 1,5), só a partir do andar 30. */
export function ecosPorAndar(andarMax: number): number {
  if (!(andarMax >= ANDAR_PRESTIGIO)) return 0;
  const r = Math.floor(((andarMax - PRESTIGIO_ANDAR_DESCONTO) / PRESTIGIO_DIVISOR) ** PRESTIGIO_EXPOENTE);
  return Number.isFinite(r) && r > 0 ? r : 0;
}

/**
 * Quantas vezes valem os Ecos de quem segue subindo depois da boa hora. Só soma, nunca tira.
 * Fica em 1 na primeira subida, que já tem o próprio ritmo, e nos desafios, que têm metas próprias.
 */
export function multDaEspera(s: GameState): number {
  if (s.refroes.recorde < ANDAR_PRESTIGIO || s.desafio !== '') return 1;
  return Math.min(ESPERA_MAX, 1 + (Math.max(0, s.alemDoRecordeS - SINO_BOA_HORA_S) / 3600) * ESPERA_POR_HORA);
}

/** Ecos a mais (0,15 = 15%) pelos acertos no anel desta subida. */
export function bonusDoAnel(s: GameState): number {
  return ANEL_ECOS_MAX * Math.min(1, Math.max(0, s.acertosNaSubida) / ANEL_ACERTOS);
}

/** Ecos de quem tocar o Sino tendo chegado a este andar, com os bônus permanentes, o da espera e o do anel. */
function ecosNoAndar(s: GameState, andar: number): number {
  const base = ecosPorAndar(andar);
  const primeiro = base > 0 && s.estatisticas.prestigios === 0 ? PRIMEIRO_SINO_ECOS : 0;
  return primeiro + Math.floor(base * (1 + (regiaoCompleta(s, 4) ? MEMORIA_BONUS_ECOS : 0) + PREMIO_PRIMEIRA * s.desafiosFeitos.primeira) * multEcosDoBronze(s) * multDaEspera(s) * (1 + bonusDoAnel(s)));
}

export function ecosAoPrestigiar(s: GameState): number {
  return ecosNoAndar(s, s.andarMax);
}

/** Quantas vezes o dano e o ouro ficam maiores depois de tocar o Sino agora (1,1 = 10% a mais). */
export function forcaDoSino(s: GameState): number {
  const ganho = ecosAoPrestigiar(s);
  if (ganho <= 0) return 1;
  const hoje = { ...s, desafio: '' as const };
  const r = multEcos({ ...hoje, ecos: s.ecos + ganho, estatisticas: { ...s.estatisticas, ecosTotais: s.estatisticas.ecosTotais + ganho } }) / multEcos(hoje);
  return Number.isFinite(r) && r > 1 ? r : 1;
}

/** Próximo andar em que o ganho de Ecos aumenta. */
export function proximoAndarComMaisEcos(s: GameState): number {
  const atual = ecosAoPrestigiar(s);
  let a = Math.max(ANDAR_PRESTIGIO, s.andarMax + 1);
  while (ecosNoAndar(s, a) <= atual && a < s.andarMax + 10_000) a++;
  return a;
}

export function ouroInicialRun(s: GameState): number {
  const n = s.arvoreEcos.heranca;
  return n > 0 ? OURO_HERANCA_BASE * 10 ** n : OURO_INICIAL;
}

export function andarInicialRun(s: GameState): number {
  let andar = Math.max(1, ANDARES_SALTO * s.arvoreEcos.salto);
  if (ehAndarChefe(andar)) andar--; // não começa de cara num chefe
  return Math.max(1, andar);
}

/**
 * Prestígio (Eco): reseta ouro, andar, heróis e acampamento; mantém Ecos, partitura, equipamentos,
 * fragmentos, conquistas, missões e estatísticas. O grupo desta subida vira o eco da próxima,
 * e quem estava em expedição é chamado de volta. A próxima subida pode começar com um desafio da praça.
 */
export function prestigiar(estado: GameState, agora: number = Date.now(), eventos: EventoJogo[] = [], rng: () => number = Math.random, desafio: DesafioId | '' = ''): GameState {
  if (!prestigioLiberado(estado)) return estado;
  if (desafio !== '' && (!finalVisto(estado) || proximaMeta(estado, desafio) === null)) return estado;
  const ganho = ecosAoPrestigiar(estado);
  const fala = falaDoSino(estado, agora);
  const s = clonarEstado(sairDaCamara(estado));
  if (!s.falasDoSino.includes(fala.id)) s.falasDoSino.push(fala.id);
  // quem já voltou é recebido; quem está longe não ouve o Sino e segue viagem
  for (const e of s.expedicoes.filter((x) => x.resta <= 0)) receberNoRascunho(s, e.destino, rng, eventos);
  // um desafio deixa o grupo mais fraco: só vira eco se foi mais longe que o eco guardado
  if (s.desafio === '' || s.andarMax > s.ecoAnterior.andar) s.ecoAnterior = { dps: calcularDPS(s), andar: s.andarMax, herois: IDS_HEROIS.filter((id) => s.herois[id].nivel > 0) };
  s.ecos += ganho;
  s.estatisticas.ecosTotais += ganho;
  s.estatisticas.prestigios++;
  s.desafio = desafio;
  voltarAoPe(s, agora);
  const antes = s.andarAtual;
  entrarDireto(s, eventos);
  if (s.andarAtual !== antes) iniciarInimigo(s, rng, eventos);
  return s;
}

/** O pé da escada: o que toda subida nova zera (rascunho mutável). */
export function voltarAoPe(s: GameState, agora: number): void {
  s.estatisticas.ouroNaRun = 0;
  s.estatisticas.inicioRun = agora;
  s.ouro = ouroInicialRun(s);
  s.andarAtual = andarInicialRun(s);
  s.andarMax = s.andarAtual;
  s.monstrosNoAndar = 0;
  // com Bruna na estrada, o primeiro da fila que ficou começa junto
  const primeiro = IDS_HEROIS.find((id) => !emExpedicao(s, id));
  for (const id of IDS_HEROIS) s.herois[id].nivel = id === 'bruna' || id === primeiro ? 1 : 0; // equipamento fica
  s.construcoes = construcoesIniciais();
  s.recargas = recargasIniciais();
  s.partituraRefeita = false;
  for (const id of IDS_HEROIS) s.classes.trocou[id] = false;
  recomecarRefroes(s);
  recomecarToada(s);
  s.alemDoRecordeS = 0;
  s.acertosNaSubida = 0;
  recomecarPortas(s);
  s.instrumentos.orgao = 0;
  recomecarReliquias(s);
  s.musica.tocando = [];
  s.combate = combateInicial();
  iniciarInimigo(s);
}
