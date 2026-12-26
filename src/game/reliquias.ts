// Relíquias: onde se acham, quais o grupo leva e as perguntas que as outras regras fazem sobre elas.
import {
  ANDAR_RELIQUIAS,
  CHANCE_RELIQUIA_CAMARA,
  CHANCE_RELIQUIA_CHEFE,
  CHANCE_RELIQUIA_VIAGEM,
  BONUS_ESTANTE,
  DESPERTA_SAPATO_ALCANCE,
  DESPERTA_VAGALUME_SEGUIDO,
  PRECO_DESPERTAR,
  RELIQUIA_SAPATO_ALCANCE,
  RELIQUIA_VAGALUME_CHANCE,
  RELIQUIA_VAGALUME_SEGUIDO,
  RELIQUIAS_NA_MOCHILA,
} from './config';
import { ACORDES, ACORDE_POR_ID } from './data/acordes';
import { RELIQUIA_POR_ID, RELIQUIAS, type LugarId, type ReliquiaDef } from './data/reliquias';
import { clonarEstado, reliquiasIniciais } from './estado';
import { temaDoAndar } from './monstros';
import type { AcordeId, EventoJogo, GameState, ReliquiaId } from './types';

type Rng = () => number;

/** O grupo está levando esta relíquia. */
export const temReliquia = (s: GameState, id: ReliquiaId): boolean => s.reliquias.usando.includes(id);

/** O grupo está levando esta relíquia, e ela já despertou. */
export const desperta = (s: GameState, id: ReliquiaId): boolean => temReliquia(s, id) && s.reliquias.despertas.includes(id);

/** A estante aparece quando os chefes começam a deixar relíquias. */
export function reliquiasAbertas(s: GameState): boolean {
  return s.reliquias.achadas.length > 0 || Math.max(s.andarMax, s.estatisticas.andarMaxHistorico) >= ANDAR_RELIQUIAS;
}

export const doLugar = (lugar: LugarId): ReliquiaDef[] => RELIQUIAS.filter((r) => r.lugar === lugar);

export function faltamEm(s: GameState, lugar: LugarId): ReliquiaId[] {
  return doLugar(lugar).filter((r) => !s.reliquias.achadas.includes(r.id)).map((r) => r.id);
}

// ---------- Achar ----------

function passoDaChance(lugar: LugarId): number {
  if (lugar === 'mercadora') return 0;
  if (lugar === 'arma' || lugar === 'armadura' || lugar === 'amuleto') return CHANCE_RELIQUIA_CAMARA;
  if (lugar === 'rio' || lugar === 'estrada' || lugar === 'vilas') return CHANCE_RELIQUIA_VIAGEM[lugar];
  return CHANCE_RELIQUIA_CHEFE[Number(lugar.slice('regiao'.length))] ?? 0;
}

/** Chance da próxima tentativa neste lugar. Cresce a cada uma sem achar, e a primeira relíquia da vida é certa num chefe. */
export function chanceDaReliquia(s: GameState, lugar: LugarId): number {
  if (!reliquiasAbertas(s) || faltamEm(s, lugar).length === 0) return 0;
  if (s.reliquias.achadas.length === 0 && lugar.startsWith('regiao')) return 1;
  return Math.min(1, passoDaChance(lugar) * ((s.reliquias.azar[lugar] ?? 0) + 1));
}

/** Estas tiram alguma coisa em troca: quem decide usar é a pessoa. */
const COBRAM: ReliquiaId[] = ['rolha', 'pedra', 'apito'];

/** Entrega a relíquia. Com espaço sobrando, e se ela não cobra nada em troca, o grupo já sai usando (rascunho mutável). */
export function acharReliquia(s: GameState, id: ReliquiaId, eventos: EventoJogo[]): void {
  const r = s.reliquias;
  if (r.achadas.includes(id)) return;
  r.achadas.push(id);
  r.novas.push(id);
  if (r.usando.length < RELIQUIAS_NA_MOCHILA && !COBRAM.includes(id)) r.usando.push(id);
  eventos.push({ tipo: 'reliquiaAchada', id });
  conferirAcorde(s, eventos);
}

/** Uma tentativa neste lugar (rascunho mutável). */
export function procurarReliquia(s: GameState, lugar: LugarId, rng: Rng, eventos: EventoJogo[]): void {
  const chance = chanceDaReliquia(s, lugar);
  if (chance <= 0) return;
  if (rng() >= chance) {
    s.reliquias.azar[lugar] = (s.reliquias.azar[lugar] ?? 0) + 1;
    return;
  }
  delete s.reliquias.azar[lugar];
  const faltam = faltamEm(s, lugar);
  acharReliquia(s, faltam[Math.min(faltam.length - 1, Math.floor(rng() * faltam.length))], eventos);
}

/** Um chefe da torre caiu. Cada um conta uma vez por subida, mesmo que a pessoa volte lá (rascunho mutável). */
export function reliquiaDoChefe(s: GameState, rng: Rng, eventos: EventoJogo[]): void {
  if (s.tentativa || !reliquiasAbertas(s) || s.reliquias.chefes.includes(s.andarAtual)) return;
  s.reliquias.chefes.push(s.andarAtual);
  procurarReliquia(s, `regiao${temaDoAndar(s.andarAtual).indice}`, rng, eventos);
}

// ---------- Levar ----------

/** No meio de uma luta de chefe ou de câmara ninguém mexe na mochila. */
export const podeTrocarReliquias = (s: GameState): boolean => s.combate.chefeTempoRestante === null && !s.tentativa;

/** Põe ou tira uma relíquia. Com as três vagas cheias, é preciso dizer qual sai. */
export function levarReliquia(estado: GameState, id: ReliquiaId, sai?: ReliquiaId): GameState {
  if (!estado.reliquias.achadas.includes(id) || !podeTrocarReliquias(estado)) return estado;
  const s = clonarEstado(estado);
  const { usando } = s.reliquias;
  const i = usando.indexOf(id);
  const troca = sai === undefined ? -1 : usando.indexOf(sai);
  if (i >= 0) usando.splice(i, 1);
  else if (troca >= 0) usando[troca] = id;
  else if (usando.length < RELIQUIAS_NA_MOCHILA) usando.push(id);
  else return estado;
  conferirAcorde(s);
  return s;
}

// ---------- Despertar ----------

export const feitoDe = (s: GameState, id: ReliquiaId): number => Math.min(RELIQUIA_POR_ID[id].alvo, Math.floor((s.reliquias.feitos[id] ?? 0) + 1e-6));

/** Soma na proeza da relíquia que o grupo leva (rascunho mutável). */
export function contarFeito(s: GameState, id: ReliquiaId, eventos: EventoJogo[], n = 1): void {
  const r = s.reliquias;
  const { alvo } = RELIQUIA_POR_ID[id];
  const antes = r.feitos[id] ?? 0;
  if (s.tentativa || antes >= alvo || !temReliquia(s, id) || r.despertas.includes(id)) return;
  r.feitos[id] = Math.min(alvo, antes + n);
  if (r.feitos[id] >= alvo) eventos.push({ tipo: 'podeDespertar', id });
}

/** A proeza está feita e ela ainda dorme. */
export const prontaParaDespertar = (s: GameState, id: ReliquiaId): boolean => s.reliquias.achadas.includes(id) && !s.reliquias.despertas.includes(id) && feitoDe(s, id) >= RELIQUIA_POR_ID[id].alvo;

export const precoDeDespertar = (s: GameState): number => PRECO_DESPERTAR * (1 + s.reliquias.despertas.length);

export function despertarReliquia(estado: GameState, id: ReliquiaId): GameState {
  const preco = precoDeDespertar(estado);
  if (estado.tentativa || !prontaParaDespertar(estado, id) || estado.fragmentos < preco) return estado;
  const s = clonarEstado(estado);
  s.fragmentos -= preco;
  s.reliquias.despertas.push(id);
  return s;
}

/** Relíquias despertas que ficaram em casa. */
export const naEstanteViva = (s: GameState): number => s.reliquias.despertas.filter((id) => !s.reliquias.usando.includes(id)).length;

export const multEstante = (s: GameState): number => (s.tentativa ? 1 : 1 + BONUS_ESTANTE * naEstanteViva(s));

// ---------- Acordes ----------

/** O acorde que soa com as três que o grupo leva. Na torre da semana, nenhum. */
export function acordeAtual(s: GameState): AcordeId | null {
  const { usando } = s.reliquias;
  if (s.tentativa || usando.length < RELIQUIAS_NA_MOCHILA) return null;
  return ACORDES.find((a) => a.trio.every((id) => usando.includes(id)))?.id ?? null;
}

export const temAcorde = (s: GameState, id: AcordeId): boolean => acordeAtual(s) === id;

/** Anota o acorde que acabou de soar pela primeira vez (rascunho mutável). */
export function conferirAcorde(s: GameState, eventos: EventoJogo[] = []): void {
  const id = acordeAtual(s);
  if (!id || s.reliquias.acordes.includes(id)) return;
  s.reliquias.acordes.push(id);
  eventos.push({ tipo: 'acorde', id });
}

/** Leva de uma vez o trio de um acorde já descoberto. */
export function levarAcorde(estado: GameState, id: AcordeId): GameState {
  const { trio } = ACORDE_POR_ID[id];
  if (!estado.reliquias.acordes.includes(id) || temAcorde(estado, id) || !podeTrocarReliquias(estado) || !trio.every((r) => estado.reliquias.achadas.includes(r))) return estado;
  const s = clonarEstado(estado);
  s.reliquias.usando = [...trio];
  return s;
}

/** A pessoa olhou a relíquia: o aviso de novidade some. */
export function verReliquia(estado: GameState, id: ReliquiaId): GameState {
  if (!estado.reliquias.novas.includes(id)) return estado;
  const s = clonarEstado(estado);
  s.reliquias.novas = s.reliquias.novas.filter((x) => x !== id);
  return s;
}

/** O Sino zera o que estava guardado para esta subida; a coleção fica (rascunho mutável). */
export function recomecarReliquias(s: GameState): void {
  const { achadas, novas, usando, azar, feitos, despertas, acordes } = s.reliquias;
  s.reliquias = { ...reliquiasIniciais(), achadas, novas, usando, azar, feitos, despertas, acordes };
}

// ---------- O que mudam na conta ----------

/** Sapato do avesso: os andares fáceis passam depressa. */
export function andarDoSapato(s: GameState): boolean {
  return temReliquia(s, 'sapato') && s.andarAtual <= s.estatisticas.andarMaxHistorico * (desperta(s, 'sapato') ? DESPERTA_SAPATO_ALCANCE : RELIQUIA_SAPATO_ALCANCE);
}

/** Vaga-lume no pote: um dourado chama outro. Só vale antes de o próximo inimigo ser sorteado. */
export function chanceDoVagalume(s: GameState): number {
  if (!temReliquia(s, 'vagalume')) return 0;
  return s.combate.dourado ? (desperta(s, 'vagalume') ? DESPERTA_VAGALUME_SEGUIDO : RELIQUIA_VAGALUME_SEGUIDO) : RELIQUIA_VAGALUME_CHANCE;
}
