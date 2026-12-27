// Os chefes do teatro: acima do andar 500, a vida deles para em partes, e cada parte espera uma resposta do grupo.
import {
  ANDARES_DA_ESTREIA,
  ANDAR_MANHA,
  ANDAR_TEATRO,
  ATORDOADO_S,
  CANTO_NOTA_S,
  CANTO_NOTAS,
  EMBALO_MONSTROS,
  INTERVALO_CHEFE,
  INTERVALO_REGENTE,
  PERGUNTA_ENTRADA_S,
  PERGUNTA_ERRO_S,
  PERGUNTA_FOLGA_S,
  PERGUNTA_PRAZO_MINIMO_S,
  PERGUNTA_PRAZO_S,
  PERGUNTA_VIDA,
  PERGUNTA_VIDA_ESTREIA,
  PERGUNTAS_POR_ANDAR,
  PSIU_S,
  REPLICA_ACERTOS,
  REPLICA_TOQUE,
  SINOS_MELODIA,
  TROPECO_ALIVIO_S,
  TROPECO_VIDA,
} from './config';
import { HABILIDADES } from './data/habilidades';
import { IDS_HEROIS } from './data/herois';
import { VIZINHANCA } from './data/manha';
import { TEATRO, type FiguraDoTeatro } from './data/teatro';
import { habilidadeAprendida, semHabilidades } from './habilidades';
import { lutando } from './herois';
import type { EventoJogo, GameState, HeroiId, PerguntaId, Ritmo } from './types';

/** O pessoal do teatro até o 1300, e a vizinhança do Dia Seguinte depois. */
export const elencoDoAndar = (andar: number): FiguraDoTeatro[] => (andar > ANDAR_MANHA ? VIZINHANCA : TEATRO);

/** Quem guarda este andar, ou null. Os múltiplos de 50 são dos guardiões e das plateias. */
export function figuraDoAndar(andar: number): FiguraDoTeatro | null {
  if (andar < ANDAR_TEATRO) return TEATRO[ANDARES_DA_ESTREIA.indexOf(andar)] ?? null;
  if (andar % INTERVALO_REGENTE === 0) return null;
  const elenco = elencoDoAndar(andar);
  const primeiro = andar > ANDAR_MANHA ? ANDAR_MANHA + INTERVALO_CHEFE : ANDAR_TEATRO;
  const dez = Math.floor(andar / INTERVALO_CHEFE) - primeiro / INTERVALO_CHEFE;
  const puladas = Math.floor(andar / INTERVALO_REGENTE) - Math.floor(primeiro / INTERVALO_REGENTE);
  // no fim da lista a conta dá negativa por um instante: o andar 1301 ainda não tem chefe
  return elenco[Math.max(0, dez - puladas) % elenco.length];
}

/** O que o chefe deste andar pergunta, em ordem. Mais acima são mais perguntas, e elas se misturam. */
export function perguntasDoAndar(andar: number): PerguntaId[] {
  const figura = figuraDoAndar(andar);
  if (!figura || andar % INTERVALO_CHEFE !== 0) return [];
  const { quantas } = PERGUNTAS_POR_ANDAR.findLast((p) => andar >= p.de)!;
  const elenco = elencoDoAndar(andar);
  const dele = elenco.indexOf(figura);
  return Array.from({ length: quantas }, (_, i) => (quantas <= 2 ? figura.pergunta : elenco[(dele + i) % elenco.length].pergunta));
}

/** Só chefe que nunca caiu pergunta: refazer o caminho continua rápido. */
export function perguntasDaLuta(s: GameState): PerguntaId[] {
  if (s.combate.chefeTempoRestante === null || s.camaras.luta) return [];
  // na torre da semana só a vizinhança do Dia Seguinte pergunta, uma vez por chefe
  if (s.tentativa) return s.andarAtual > ANDAR_MANHA ? perguntasDoAndar(s.andarAtual).slice(0, 1) : [];
  if (s.desafio !== '' || s.andarAtual < s.estatisticas.andarMaxHistorico) return [];
  return perguntasDoAndar(s.andarAtual);
}

export const perguntaAgora = (s: GameState): PerguntaId | '' => s.combate.teatro.pergunta;

/** O Lanterninha está esperando silêncio. */
export const pedePsiu = (s: GameState): boolean => perguntaAgora(s) === 'psiu';

/** Vida que o chefe não perde enquanto não ouvir a próxima resposta (0 = pode cair). */
export function pisoDoTeatro(s: GameState): number {
  const total = perguntasDaLuta(s).length;
  return (s.combate.hpMax * Math.max(0, total - s.combate.teatro.respondidas)) / (total + 1);
}

const derrotasAqui = (s: GameState): number => (s.combate.teatro.tropecoAndar === s.andarAtual ? s.combate.teatro.tropecos : 0);

/** O Galo ainda está cantando: a pessoa escuta e decora. */
export const duracaoDoCanto = (s: GameState): number => s.combate.teatro.canto.length * CANTO_NOTA_S + PERGUNTA_FOLGA_S;
export const cantando = (s: GameState): boolean => perguntaAgora(s) === 'canto' && s.combate.teatro.folga > 0;
/** Qual nota está soando agora, ou -1. */
export const notaCantada = (s: GameState): number => (cantando(s) ? Math.min(s.combate.teatro.canto.length - 1, Math.floor((duracaoDoCanto(s) - s.combate.teatro.folga) / CANTO_NOTA_S)) : -1);

/** Quanto o grupo leva para responder sozinho. Cada derrota no mesmo andar encurta. */
export function prazoDaPergunta(s: GameState): number {
  const t = s.combate.teatro;
  // o tempo de ouvir o canto não conta
  return Math.max(PERGUNTA_PRAZO_MINIMO_S, PERGUNTA_PRAZO_S - derrotasAqui(s) * TROPECO_ALIVIO_S) + (t.pergunta === 'canto' ? duracaoDoCanto(s) : 0);
}

/** Quantas vezes a vida de um chefe comum. Volta a ser a de um comum depois de algumas derrotas: ninguém fica preso. */
export const vidaDoTeatro = (s: GameState): number => (!s.tentativa && perguntasDaLuta(s).length > 0 ? Math.max(1, (perguntasDaLuta(s).length === 1 ? PERGUNTA_VIDA_ESTREIA : PERGUNTA_VIDA) - derrotasAqui(s) * TROPECO_VIDA) : 1);

export const metaDaPergunta = (p: PerguntaId, notas = 1): number => (p === 'canto' ? notas : p === 'replica' ? REPLICA_ACERTOS : p === 'psiu' ? PSIU_S : 1);

/** Nova luta: as perguntas recomeçam, o embalo e os tropeços ficam (rascunho mutável). */
export function prepararTeatro(s: GameState): void {
  Object.assign(s.combate.teatro, { pergunta: '', heroi: '', canto: [], feito: 0, tempo: 0, folga: 0, errou: false, respondidas: 0, limpas: 0 });
}

/** Quem pode ser chamado agora: está na luta e sabe a habilidade. */
function chamaveis(s: GameState): HeroiId[] {
  return semHabilidades(s) ? [] : IDS_HEROIS.filter((id) => lutando(s, id) && habilidadeAprendida(s, id) && !(id === 'kira' && s.combate.dedoLeve > 0));
}

/** A vida chegou na parte: o chefe para e pergunta (rascunho mutável). */
export function perguntar(s: GameState, rng: () => number, eventos: EventoJogo[]): void {
  const t = s.combate.teatro;
  const perguntas = perguntasDaLuta(s);
  if (t.pergunta !== '' || t.respondidas >= perguntas.length || s.combate.aviso > 0 || s.combate.luta < PERGUNTA_ENTRADA_S - 1e-9 || s.combate.hp > pisoDoTeatro(s) * (1 + 1e-9)) return;
  // atordoado também pergunta: um grupo que atordoa sem parar segurava o chefe calado até o relógio acabar
  s.combate.atordoado = 0;
  let id = perguntas[t.respondidas];
  if (id === 'deixa') {
    const podem = chamaveis(s);
    if (podem.length === 0) id = 'replica';
    else {
      t.heroi = podem[Math.min(podem.length - 1, Math.floor(rng() * podem.length))];
      s.recargas[t.heroi] = 0;
    }
  }
  t.pergunta = id;
  t.feito = t.tempo = 0;
  t.folga = PERGUNTA_FOLGA_S;
  t.errou = false;
  if (id === 'canto') {
    const { notas } = CANTO_NOTAS.findLast((c) => s.andarAtual >= c.de)!;
    t.canto = Array.from({ length: notas }, () => Math.min(SINOS_MELODIA - 1, Math.floor(rng() * SINOS_MELODIA)));
    t.folga = duracaoDoCanto(s);
  }
  eventos.push({ tipo: 'pergunta', id });
}

/** Segundos até a pergunta de agora mudar sozinha, ou até o chefe terminar de se apresentar. */
export function ateResponder(s: GameState): number {
  const t = s.combate.teatro;
  if (t.pergunta === '') return s.combate.luta < PERGUNTA_ENTRADA_S && perguntasDaLuta(s).length > 0 ? PERGUNTA_ENTRADA_S - s.combate.luta : Infinity;
  const prazo = prazoDaPergunta(s) - t.tempo;
  return Math.max(1e-6, Math.min(prazo, t.folga > 0 ? t.folga : Infinity, t.pergunta === 'psiu' && t.folga <= 0 ? PSIU_S - t.feito : Infinity));
}

/** O tempo passa durante a pergunta (rascunho mutável). */
export function passarPergunta(s: GameState, dt: number, eventos: EventoJogo[]): void {
  const t = s.combate.teatro;
  if (t.pergunta === '') return;
  t.tempo += dt;
  if (t.folga > 0) t.folga = t.folga - dt > 1e-9 ? t.folga - dt : 0;
  else if (t.pergunta === 'psiu') t.feito += dt;
  if (t.pergunta === 'psiu' && t.feito >= PSIU_S - 1e-9) responder(s, false, eventos);
  else if (t.tempo >= prazoDaPergunta(s) - 1e-9) responder(s, true, eventos);
}

function responder(s: GameState, sozinho: boolean, eventos: EventoJogo[]): void {
  const t = s.combate.teatro;
  const limpa = !sozinho && !t.errou;
  t.respondidas++;
  if (limpa) t.limpas++;
  t.pergunta = '';
  t.heroi = '';
  s.combate.atordoado = Math.max(s.combate.atordoado, ATORDOADO_S);
  eventos.push({ tipo: 'resposta', sozinho, limpa });
}

/** Resposta errada: a contagem volta e o relógio perde um pedaço (rascunho mutável). */
function errar(s: GameState, eventos: EventoJogo[]): void {
  const c = s.combate;
  if (c.teatro.folga > 0) return;
  c.teatro.feito = 0;
  c.teatro.errou = true;
  // quem erra o canto ouve de novo
  c.teatro.folga = c.teatro.pergunta === 'canto' ? duracaoDoCanto(s) : PERGUNTA_FOLGA_S;
  c.chefeTempoRestante = Math.max(0.1, (c.chefeTempoRestante ?? 0) - PERGUNTA_ERRO_S);
  eventos.push({ tipo: 'respostaErrada' });
}

/** Um dos sinos do Galo. Devolve false se ele não está perguntando nada (rascunho mutável). */
export function cantarDeVolta(s: GameState, sino: number, eventos: EventoJogo[]): boolean {
  const t = s.combate.teatro;
  if (t.pergunta !== 'canto') return false;
  if (t.folga > 0) return true;
  if (t.canto[t.feito] !== sino) errar(s, eventos);
  else {
    t.feito++;
    eventos.push({ tipo: 'notaDoCanto', sino });
    if (t.feito >= t.canto.length) responder(s, false, eventos);
  }
  return true;
}

/** Um toque durante a pergunta. Devolve false se ele não pode ferir (rascunho mutável). */
export function tocarNaPergunta(s: GameState, ritmo: Ritmo, eventos: EventoJogo[]): boolean {
  const t = s.combate.teatro;
  if (t.pergunta === 'psiu') {
    errar(s, eventos);
    return false;
  }
  if (t.pergunta !== 'replica') return true;
  if (ritmo === 'cedo') {
    t.feito = Math.max(0, t.feito - 1);
    t.errou = true;
  } else t.feito += ritmo === 'perfeito' ? 1 : REPLICA_TOQUE;
  if (t.feito >= REPLICA_ACERTOS - 1e-9) responder(s, false, eventos);
  return true;
}

/** Uma habilidade pedida pela mão do jogador. Devolve false se ela não deve sair (rascunho mutável). */
export function habilidadeNaPergunta(s: GameState, id: HeroiId, eventos: EventoJogo[]): boolean {
  const t = s.combate.teatro;
  if (t.pergunta === 'psiu') {
    errar(s, eventos);
    return false;
  }
  if (t.pergunta !== 'deixa') return true;
  if (id === t.heroi) responder(s, false, eventos);
  else errar(s, eventos);
  return true;
}

/** O chefe caiu ouvindo só respostas certas: metade dos monstros sai da frente até o próximo (rascunho mutável). */
export function aplaudirElenco(s: GameState, eventos: EventoJogo[]): void {
  const t = s.combate.teatro;
  const total = perguntasDaLuta(s).length;
  if (total === 0) return;
  t.tropecos = t.tropecoAndar = 0;
  if (t.limpas < total) return;
  t.embaloAte = s.andarAtual + INTERVALO_CHEFE - 1;
  s.estatisticas.decor++;
  eventos.push({ tipo: 'deCor' });
}

/** O relógio acabou no meio das perguntas (rascunho mutável). */
export function tropecar(s: GameState): void {
  if (perguntasDaLuta(s).length === 0) return;
  const t = s.combate.teatro;
  t.tropecos = t.tropecoAndar === s.andarAtual ? t.tropecos + 1 : 1;
  t.tropecoAndar = s.andarAtual;
}

export const noEmbalo = (s: GameState): boolean => s.andarAtual <= s.combate.teatro.embaloAte;

export const multEmbalo = (s: GameState): number => (noEmbalo(s) ? EMBALO_MONSTROS : 1);

/** O nome do que se pede ao herói chamado. */
export const habilidadeChamada = (s: GameState): string => (s.combate.teatro.heroi ? HABILIDADES[s.combate.teatro.heroi].nome : '');
