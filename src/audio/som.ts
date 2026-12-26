import { IDS_HEROIS } from '../game/data/herois';
import { DUETO_POR_ID } from '../game/data/duetos';
import { lutando } from '../game/herois';
import type { Casa, GameState, HeroiId, Noite, ToadaId } from '../game/types';
import { RARIDADES, COMPASSO_CIDADE_S, COMPASSO_S, TEMPO_ANDAMENTO } from '../game/config';
import { pedeSilencio, tempoArrasta, tempoCorre } from '../game/regras';
import { temaDoAndar } from '../game/monstros';
import { ouvir, type EventoCena } from '../store/eventos';
import { useJogo } from '../store/jogo';
import { atrasoDoSom } from './atraso';
import { afinar, notaDoAcerto, notaDoGrau, type Harmonia } from './harmonia';
import { badalada, bigorna, coro, freq, marimba as marimbaCrua, sopro, tambor, trombeta, vidro as vidroCru, viola as violaCrua } from './instrumentos';
import { abafar, montarMesa, type Mesa } from './mesa';
import { agoraS, mudarPeriodo, sincronizar } from './relogio';
import { CAMARA_POR_PORTA } from '../game/data/camaras';
import { agendarBatida } from './batidas';
import { agendarEmbalo, agendarPasso, harmoniaDaRegiao, passosDoAnel, passosDoCompasso, segundosPorPasso, type EstadoMusical } from './musica';
import { agendarMargem, agendarPauta, altura, harmoniaDaPauta, PASSOS_COMPASSO } from './pauta';
import { toadaAgora } from '../game/toadas';
import { useCanja } from '../store/canja';
import { PAUTA_COMPASSOS } from '../game/config';
import { useNoite } from '../store/noite';
import { compassoLido } from '../game/estrada';
import { andamentoDaPauta, musicaToca, proximaPauta } from '../game/pauta';

let mesa: Mesa | null = null;
let passo = 0;
let proximo = 0;
let musical: EstadoMusical = { regiao: 0, chefe: false };
let silencioAte = 0;
let calado = false;
const ultimoSom: Record<string, number> = {};

/** Os acordes já agendados, com a hora de cada um: a trilha anda um instante na frente do que se ouve. */
const acordes: { em: number; h: Harmonia }[] = [{ em: 0, h: harmoniaDaPauta(0) }];

function anotarAcorde(h: Harmonia, em: number): void {
  acordes.push({ em, h });
  while (acordes.length > 1 && acordes[1].em <= mesa!.ctx.currentTime) acordes.shift();
}

function acordeSoando(): Harmonia {
  const t = mesa!.ctx.currentTime;
  return (acordes.findLast((a) => a.em <= t) ?? acordes[0]).h;
}

// Nos efeitos, estes três sempre caem na escala da região: fora dela brigariam com a música.
type Tocada = [ctx: AudioContext, d: AudioNode, midi: number, t: number, vol?: number, dur?: number];
const vidro = (...[ctx, d, midi, ...resto]: Tocada) => vidroCru(ctx, d, afinar(acordeSoando(), midi), ...resto);
const marimba = (...[ctx, d, midi, t, vol]: Tocada) => marimbaCrua(ctx, d, afinar(acordeSoando(), midi), t, vol);
const viola = (...[ctx, d, midi, t, vol]: Tocada) => violaCrua(ctx, d, afinar(acordeSoando(), midi), t, vol);

let prova: ToadaId | null = null;

/** Troca o ritmo só para a pessoa ouvir antes de escolher; null volta para o da subida. */
export function provarToada(id: ToadaId | null): void {
  prova = id;
}

/** Cada câmara toca a música de uma região, no andamento de chefe. */
function musicaDaLuta(s: GameState): EstadoMusical {
  const { luta } = s.camaras;
  if (luta) return { regiao: CAMARA_POR_PORTA[luta.porta].regiao, chefe: true };
  const andamento = tempoCorre(s) ? TEMPO_ANDAMENTO.corre : tempoArrasta(s) ? TEMPO_ANDAMENTO.arrasta : 1;
  return { regiao: temaDoAndar(s.andarAtual).indice, chefe: s.combate.chefeTempoRestante !== null, andamento, toada: prova ?? toadaAgora(s) };
}

/** O minuto de silêncio vale para o jogo inteiro: música e efeitos somem devagar e voltam devagar. */
export function calar(sim: boolean): void {
  calado = sim;
  acompanharJogo(useJogo.getState().estado);
}

/** Só mexe no volume quando ele muda: esta conta roda várias vezes por segundo. */
const alvos = new WeakMap<AudioParam, number>();
function levarAte(p: AudioParam, valor: number, t: number, demora: number): void {
  if (alvos.get(p) === valor) return;
  alvos.set(p, valor);
  p.setTargetAtTime(valor, t, demora);
}

/** Cada herói novo entra na música com calma. */
function acompanharJogo(s: GameState): void {
  if (!mesa) return;
  const { ctx, musica, efeitos, ganhos } = mesa;
  const t = ctx.currentTime;
  const c = s.configuracoes;
  // um golpe que pede silêncio abaixa a música: dá para ouvir que é hora de parar
  const { noite } = useNoite.getState();
  const quieto = !noite && pedeSilencio(s) ? 0.2 : 1;
  levarAte(musica.gain, calado || t < silencioAte ? 0 : c.volumeMusica * 0.55 * quieto, t, calado ? 0.9 : t < silencioAte ? 0.05 : 0.25);
  levarAte(efeitos.gain, calado ? 0 : c.volumeEfeitos * 0.7, t, calado ? 0.3 : 0.05);
  // na canja quem convidou deixa a parte dele para a pessoa
  const canja = useCanja.getState().sessao;
  const vez = canja && !canja.fim ? canja.heroi : null;
  for (const id of IDS_HEROIS) levarAte(ganhos[id].gain, ensaio || (noite ? noite.trio.includes(id) : lutando(s, id)) ? (id === vez ? 0.2 : 1) : 0, t, ensaio || noite ? 0.05 : vez ? 0.2 : 0.8);
}

/** Sem volume nenhum, o som dorme e não gasta bateria. O ensaio conta o tempo por ele, então segue acordado. */
const mudo = (s: GameState): boolean => s.configuracoes.volumeMusica <= 0 && s.configuracoes.volumeEfeitos <= 0 && !ensaio;

/** O que a luta acrescenta à trilha. */
function embalo(s: GameState) {
  const c = s.combate;
  return { sequencia: c.sequencia, chefeNoFim: c.chefeTempoRestante !== null && c.espera <= 0 && c.hpMax > 0 && c.hp / c.hpMax < 0.25 };
}

/** Na pauta o anel fecha a cada meio compasso, junto com as batidas fortes do tambor. */
const PASSOS_DO_ANEL = 8;

// ---------- A música da pauta: segue o compasso em que a luta está ----------

const PASSOS_DA_VOLTA = PAUTA_COMPASSOS * PASSOS_COMPASSO;
let passoPauta = 0;
let ajuste = 1; // a trilha corre ou espera um pouco para andar junto com a luta
let vistaEm = 0; // quando a posição da luta mudou pela última vez
let ultimaPosicao = -1;
/** Quem dá a música agora: o ensaio, a noite em outra cidade ou a pauta da luta. */
function fonte(s: GameState): { posicao: number; andamento: number; casas: readonly Casa[]; parada: boolean } | null {
  const { noite, parada } = useNoite.getState();
  if (ensaio) return { posicao: 0, andamento: 1 / COMPASSO_S, casas: ensaio.casas, parada: false };
  // entre uma rua e outra sobra só o pulso, bem baixo
  if (noite) return { posicao: noite.posicao, andamento: 1 / COMPASSO_CIDADE_S, casas: noite.fase === 'toca' && !parada ? paginaDaNoite(noite) : [], parada: noite.fase !== 'toca' || parada };
  if (!musicaToca(s)) return null;
  // a volta nova pode trazer outra pauta, e a trilha chega nela um instante antes da luta
  return { posicao: s.musica.posicao, andamento: andamentoDaPauta(s), casas: Math.floor(passoPauta / PASSOS_COMPASSO) === 0 && s.musica.posicao > PAUTA_COMPASSOS - 1 ? proximaPauta(s) : s.musica.tocando, parada: false };
}

/** A folha que soa agora. A trilha anda um instante na frente da luta, e na virada já lê a próxima. */
function paginaDaNoite(n: Noite): Casa[] {
  const naVirada = Math.floor(passoPauta / PASSOS_COMPASSO) === 0 && n.posicao > PAUTA_COMPASSOS - 1;
  const inicio = ((Math.floor(compassoLido(n) / PAUTA_COMPASSOS) + (naVirada ? 1 : 0)) * PAUTA_COMPASSOS) % n.tocando.length;
  return n.tocando.slice(inicio, inicio + PAUTA_COMPASSOS);
}

/** Quem canta no ensaio: o grupo ou a gente de Outra Margem. */
export type Voz = 'grupo' | 'margem';

let ensaio: { casas: readonly Casa[]; ouvindo: number; voz: Voz } | null = null;
const agendados: { indice: number; em: number }[] = [];

/** Toca uma pauta inteira do começo, sem mexer na luta. `null` volta para a música dela. */
export function ensaiar(casas: readonly Casa[] | null, voz: Voz = 'grupo'): void {
  ensaio = casas && { casas: [...casas], ouvindo: 0, voz };
  acordar();
  agendados.length = 0;
  passoPauta = 0;
  if (mesa) proximo = Math.max(proximo, mesa.ctx.currentTime + 0.05);
}

/** A pauta em uma linha só: o estado é recriado a cada passo, e a lista nova não pode reiniciar a música. */
export const chaveDaPauta = (casas: readonly Casa[]): string => casas.join();
export const pautaDaChave = (chave: string): Casa[] => (chave === '' ? [] : (chave.split(',') as Casa[]));

/** O compasso que está soando no ensaio, ou null fora dele. */
export function compassoDoEnsaio(): number | null {
  if (!ensaio) return null;
  if (!mesa) return 0;
  while (agendados.length > 0 && agendados[0].em <= mesa.ctx.currentTime) ensaio.ouvindo = agendados.shift()!.indice;
  return ensaio.ouvindo;
}

/** Acerta a trilha com o compasso da luta: diferença pequena se corrige no andamento, grande pula para o lugar. */
function acertarPauta(posicao: number, andamento: number, agora: number): void {
  if (posicao !== ultimaPosicao) {
    ultimaPosicao = posicao;
    vistaEm = agora;
  }
  const alvo = (posicao + (Math.min(0.2, agora - vistaEm) + proximo - agora) * andamento) * PASSOS_COMPASSO;
  const falta = ((((alvo - passoPauta + PASSOS_DA_VOLTA / 2) % PASSOS_DA_VOLTA) + PASSOS_DA_VOLTA) % PASSOS_DA_VOLTA) - PASSOS_DA_VOLTA / 2;
  ajuste = Math.min(1.06, Math.max(0.94, 1 + falta * 0.015));
  if (Math.abs(falta) < 6) return;
  passoPauta = (Math.round(alvo / PASSOS_DO_ANEL) * PASSOS_DO_ANEL) % PASSOS_DA_VOLTA;
  ajuste = 1;
}

/** Um passo da pauta. Devolve quanto ele dura. */
function passoDaPauta(s: GameState, f: NonNullable<ReturnType<typeof fonte>>, m: Mesa): number {
  const naCidade = !ensaio && useNoite.getState().noite !== null;
  if (!ensaio && !f.parada && passoPauta % PASSOS_DO_ANEL === 0) acertarPauta(f.posicao, f.andamento, m.ctx.currentTime);
  const dp = 1 / (PASSOS_COMPASSO * f.andamento * (ensaio || f.parada ? 1 : ajuste));
  const indice = Math.floor(passoPauta / PASSOS_COMPASSO);
  const casa = f.casas[indice] ?? '';
  if (ensaio && passoPauta % PASSOS_COMPASSO === 0) agendados.push({ indice, em: proximo });
  if (passoPauta % PASSOS_COMPASSO === 0) anotarAcorde(harmoniaDaPauta(indice), proximo);
  if (s.configuracoes.volumeMusica > 0 && !ensaio && !naCidade) agendarEmbalo(m.ctx, m.canais, embalo(s), passoPauta % PASSOS_COMPASSO, proximo);
  if (s.configuracoes.volumeMusica > 0 && ensaio?.voz === 'margem') agendarMargem(m.ctx, m.canais, casa, indice, passoPauta % PASSOS_COMPASSO, proximo, dp);
  else if (s.configuracoes.volumeMusica > 0) agendarPauta(m.ctx, m.canais, { casa, indice, chefe: naCidade || (!ensaio && s.combate.chefeTempoRestante !== null), nivel: casa === '' ? 0 : naCidade ? 1 : s.musica.frases[casa] }, passoPauta % PASSOS_COMPASSO, proximo, dp);
  const toada = prova ?? toadaAgora(s);
  if (toada && casa !== '' && !ensaio && !naCidade && s.configuracoes.volumeMusica > 0) agendarBatida(m.ctx, m.canais.fundo, toada, passoPauta % PASSOS_COMPASSO, proximo, dp, (grau, oitava) => altura(indice, grau, oitava));
  // o ensaio pode ter mais de uma página
  passoPauta = (passoPauta + 1) % (ensaio ? Math.max(PASSOS_DA_VOLTA, ensaio.casas.length * PASSOS_COMPASSO) : PASSOS_DA_VOLTA);
  return dp;
}

let pediuSom = -9;

function agendar(): void {
  const s = useJogo.getState().estado;
  const daPauta = fonte(s);
  if (mesa && document.visibilityState === 'visible') {
    if (mudo(s)) {
      if (mesa.ctx.state === 'running') void mesa.ctx.suspend().catch(() => {});
    } else if (mesa.ctx.state === 'suspended' && agoraS() - pediuSom > 1) {
      pediuSom = agoraS();
      void mesa.ctx.resume().catch(() => {});
    }
  }
  if (!mesa || mesa.ctx.state !== 'running') {
    // sem som o anel continua, no mesmo andamento
    const daRegiao = musicaDaLuta(s);
    mudarPeriodo(daPauta ? PASSOS_DO_ANEL / (daPauta.andamento * PASSOS_COMPASSO) : segundosPorPasso(daRegiao) * passosDoAnel(daRegiao));
    return;
  }
  acompanharJogo(s);
  if (daPauta) {
    if (proximo < mesa.ctx.currentTime - 0.5) proximo = mesa.ctx.currentTime + 0.05;
    let dp = 0;
    while (proximo < mesa.ctx.currentTime + 0.25) {
      dp = passoDaPauta(s, fonte(s) ?? daPauta, mesa);
      proximo += dp;
    }
    if (dp === 0) return;
    const faltam = (PASSOS_DO_ANEL - (passoPauta % PASSOS_DO_ANEL)) % PASSOS_DO_ANEL;
    sincronizar(agoraS() + proximo + faltam * dp - mesa.ctx.currentTime + (mesa.ctx.outputLatency || 0) + atrasoDoSom(), dp * PASSOS_DO_ANEL);
    musical = musicaDaLuta(s);
    passo = passoPauta; // ao sair da pauta a trilha da região começa junto com o anel
    return;
  }
  const { ctx, canais } = mesa;
  if (proximo < ctx.currentTime - 0.5) proximo = ctx.currentTime + 0.05; // voltou de uma pausa
  const nova = musicaDaLuta(s);
  while (proximo < ctx.currentTime + 0.25) {
    if (passo % passosDoAnel(musical) === 0) {
      // música nova e andamento novo esperam o anel fechar: nem ele salta, nem a frase se corta no meio
      if (nova.regiao !== musical.regiao || nova.chefe !== musical.chefe || nova.toada !== musical.toada) passo = 0;
      musical = nova;
    }
    if (passo % passosDoCompasso(musical) === 0) anotarAcorde(harmoniaDaRegiao(musical, passo), proximo);
    if (s.configuracoes.volumeMusica > 0) {
      agendarPasso(ctx, canais, musical, passo, proximo);
      agendarEmbalo(ctx, canais, embalo(s), passo % passosDoCompasso(musical), proximo);
    }
    proximo += segundosPorPasso(musical);
    passo++;
  }
  const dp = segundosPorPasso(musical);
  const anel = passosDoAnel(musical);
  const faltam = (anel - (passo % anel)) % anel;
  sincronizar(agoraS() + proximo + faltam * dp - ctx.currentTime + (ctx.outputLatency || 0) + atrasoDoSom(), dp * anel);
}

/** Quantas semicolcheias cabem no anel do que está tocando. */
export function passosDoAnelAgora(): 4 | 8 {
  const s = useJogo.getState().estado;
  return fonte(s) ? PASSOS_DO_ANEL : passosDoAnel(mesa?.ctx.state === 'running' ? musical : musicaDaLuta(s));
}

/** Uma nota da canja, no instrumento de quem convidou e no acorde que está soando. */
export function tocarNaCanja(id: HeroiId, faixa: number, saiu: 'perfeita' | 'boa' | 'fora'): void {
  if (!mesa || mesa.ctx.state !== 'running') return;
  const s = useJogo.getState().estado;
  if (s.configuracoes.volumeEfeitos <= 0) return;
  const { ctx, efeitos: d } = mesa;
  const t = ctx.currentTime;
  if (saiu === 'fora') return tambor(ctx, d, t, 0.25, 130);
  const v = saiu === 'perfeita' ? 1 : 0.7;
  const n = notaDoGrau(acordeSoando(), [0, 4, 7][faixa]);
  if (id === 'bruna') tambor(ctx, d, t, 1.25 * v, [58, 92, 150][faixa]);
  else if (id === 'ravi') viola(ctx, d, n, t, 1.5 * v);
  else if (id === 'lucia') vidro(ctx, d, n + 12, t, 1.9 * v, 1.1);
  else if (id === 'tome') badalada(ctx, d, t, freq(n), 0.42 * v, 1.6);
  else if (id === 'kira') marimba(ctx, d, n + 12, t, 1.7 * v);
  else trombeta(ctx, d, n, t, 0.24, 1.7 * v);
}

/** Evita que dezenas de abates por segundo virem barulho. */
function podeTocar(nome: string, intervaloS: number): boolean {
  const t = mesa!.ctx.currentTime;
  if (t - (ultimoSom[nome] ?? -9) < intervaloS) return false;
  ultimoSom[nome] = t;
  return true;
}

/** O herói toca quatro notas no próprio instrumento. */
function apresentar(ctx: AudioContext, d: AudioNode, id: HeroiId, t: number, passoS: number): void {
  [62, 65, 69, 74].forEach((n, i) => {
    const q = t + i * passoS;
    if (id === 'ravi') viola(ctx, d, n, q, 1.1);
    else if (id === 'lucia') vidro(ctx, d, n + 12, q, 1.6);
    else if (id === 'tome') badalada(ctx, d, q, freq(afinar(acordeSoando(), n)), 0.3, 1.6);
    else if (id === 'kira') marimba(ctx, d, n + 12, q, 1.3);
    else if (id === 'icaro') trombeta(ctx, d, afinar(acordeSoando(), n), q, i === 3 ? 0.7 : 0.12, 1.4);
    else tambor(ctx, d, q, 0.9);
  });
}

function aplaudir(ctx: AudioContext, d: AudioNode, t: number, quantas: number, segundos: number): void {
  for (let i = 0; i < quantas; i++) {
    const q = Math.random();
    sopro(ctx, d, t + 0.1 + q * segundos, 0.1 + 0.2 * Math.sin(q * Math.PI), 0.035, 1500 + Math.random() * 1500, 900);
  }
}

/** Momentos que pedem a frente: a música recua um instante. */
const GRANDES = new Set<EventoCena['tipo']>(['golpeAnunciado', 'golpeAcertou', 'golpeInterrompido', 'golpeCamara', 'dueto', 'despertou', 'chefeEntrou', 'chefeFalhou', 'camaraVencida', 'camaraPerdida', 'instrumento', 'reflexo', 'reliquiaAchada', 'rachadura', 'promoveu']);

function tocarEfeito(e: EventoCena): void {
  if (!mesa || mesa.ctx.state !== 'running' || useJogo.getState().estado.configuracoes.volumeEfeitos <= 0) return;
  // em outra cidade não se ouve a torre
  if (useNoite.getState().noite && e.tipo !== 'palma' && e.tipo !== 'rua') return;
  const { ctx, efeitos: d } = mesa;
  const t = ctx.currentTime;
  if (e.tipo === 'abate' && e.chefe) abafar(mesa, t, 0.9);
  else if (GRANDES.has(e.tipo)) abafar(mesa, t);
  switch (e.tipo) {
    case 'toque':
      if (e.ritmo === 'perfeito') {
        // cada acerto seguido sobe um degrau do acorde
        const nota = notaDoAcerto(acordeSoando(), e.sequencia);
        tambor(ctx, d, t, 1, 74);
        vidro(ctx, d, nota, t, 1.7, 0.9);
        marimba(ctx, d, nota, t, 0.9);
      } else if (e.critico && podeTocar('critico', 0.05)) {
        tambor(ctx, d, t, 0.8, 90);
        vidro(ctx, d, 86, t, 1.3, 0.5);
      } else if (podeTocar('toque', 0.05)) {
        tambor(ctx, d, t, 0.32, 120);
        sopro(ctx, d, t, 0.12, 0.08, 2400, 700);
      }
      break;
    case 'palma':
      if (e.como === 'fora') {
        tambor(ctx, d, t, 0.2, 130);
        break;
      }
      for (let i = 0; i < (e.como === 'perfeita' ? 9 : 5); i++) sopro(ctx, d, t + Math.random() * 0.05, 0.34, 0.04, 1500 + Math.random() * 1300, 900);
      if (e.como === 'perfeita') vidro(ctx, d, 81, t, 0.9, 0.6);
      break;
    case 'rua':
      if (e.como === 'comeca') [62, 69].forEach((n, i) => marimba(ctx, d, n, t + i * 0.12, 0.8));
      else if (e.como === 'perdeu') [62, 58, 55].forEach((n, i) => viola(ctx, d, n, t + i * 0.22, 0.9));
      else {
        aplaudir(ctx, d, t, e.como === 'noite' ? 150 : 60, e.como === 'noite' ? 4 : 1.8);
        (e.como === 'noite' ? [62, 66, 69, 74, 78, 81] : [66, 69, 74]).forEach((n, i) => vidro(ctx, d, n, t + 0.1 + i * 0.09, 1.2, 1.8));
      }
      break;
    case 'concerto':
      // palmas: começam espalhadas, enchem a sala e vão rareando
      aplaudir(ctx, d, t, 90, 2.6);
      [62, 66, 69, 74, 78].forEach((n, i) => vidro(ctx, d, n, t + 0.4 + i * 0.09, 1.2, 1.8));
      break;
    case 'abate':
      if (e.chefe) {
        for (const [i, n] of [62, 66, 69, 74, 78].entries()) vidro(ctx, d, n, t + 0.56 + i * 0.09, 1.6, 1.8);
        // o estrondo cai quando o chefe racha na tela
        tambor(ctx, d, t, 1, 60);
        for (let i = 0; i < 5; i++) tambor(ctx, d, t + 0.1 + i * 0.08, 0.3 + i * 0.1, 80);
        tambor(ctx, d, t + 0.53, 1.3, 42);
        sopro(ctx, d, t + 0.53, 0.5, 0.35, 1800, 120);
        badalada(ctx, d, t + 0.53, 196, 0.5, 2.5);
      } else if (podeTocar('abate', 0.18)) {
        // o eco se solta: duas notinhas subindo
        const n = 74 + [0, 3, 5, 7, 10][Math.floor(Math.random() * 5)];
        vidro(ctx, d, n, t, 1, 0.5);
        vidro(ctx, d, n + 7, t + 0.07, 0.8, 0.6);
      }
      break;
    case 'habilidade':
      if (e.reflexo) {
        [74, 69, 65, 62].forEach((n, i) => vidro(ctx, d, n, t + i * 0.07, 0.7, 0.9));
        break;
      }
      apresentar(ctx, d, e.id, t, 0.07);
      if (e.id === 'icaro') badalada(ctx, d, t + 0.2, 147, 0.7, 3);
      if (e.id === 'bruna') for (let i = 0; i < 6; i++) tambor(ctx, d, t + i * 0.07, 0.4 + i * 0.12, 70);
      break;
    case 'dueto': {
      // primeiro um, depois os dois juntos
      const [a, b] = DUETO_POR_ID[e.id].par;
      apresentar(ctx, d, b, t + 0.12, 0.09);
      apresentar(ctx, d, a, t + 0.48, 0.07);
      apresentar(ctx, d, b, t + 0.48, 0.07);
      badalada(ctx, d, t + 0.8, 220, 0.5, 2.5);
      break;
    }
    case 'tempoMudou':
      // corda dada depressa, ou a corda acabando
      [0, 1, 2, 3].forEach((i) => bigorna(ctx, d, t + (e.corre ? 0.2 - i * i * 0.015 : i * i * 0.05), 0.22, 1900 + (e.corre ? i : -i) * 160));
      break;
    case 'mareMudou':
      sopro(ctx, d, t, 0.3, 0.9, e.cheia ? 200 : 1100, e.cheia ? 1100 : 200, 'lowpass');
      vidro(ctx, d, e.cheia ? 81 : 69, t + 0.15, 0.7, 1.2);
      break;
    case 'refundiu':
      sopro(ctx, d, t, 0.5, 1.6, 200, 1400, 'lowpass');
      [0.9, 1.25, 1.6].forEach((q, i) => bigorna(ctx, d, t + q, 0.9, 620 + i * 90));
      badalada(ctx, d, t + 2.1, 147, 1, 6);
      break;
    case 'refraoChegou':
      [69, 74, 78].forEach((n, i) => marimba(ctx, d, n, t + i * 0.11, 0.9));
      break;
    case 'refrao':
      [62, 69, 74].forEach((n) => vidro(ctx, d, n, t, 1.1, 1.4));
      tambor(ctx, d, t, 0.6, 74);
      break;
    case 'despertou':
      [62, 66, 69, 74, 78].forEach((n, i) => vidro(ctx, d, n, t + 0.15 + i * 0.07, 1.4, 2));
      badalada(ctx, d, t + 0.15, 294, 0.6, 3);
      break;
    case 'encruzilhada':
      tambor(ctx, d, t, 0.8, 52);
      [62, 69].forEach((n, i) => trombeta(ctx, d, n, t + 0.05 + i * 0.16, 0.5, 0.9));
      break;
    case 'porta':
      sopro(ctx, d, t, 0.4, 0.7, 300, 1500, 'lowpass');
      tambor(ctx, d, t, 1, 44);
      [57, 64, 69].forEach((n, i) => vidro(ctx, d, n, t + 0.12 + i * 0.06, 1.1, 1.4));
      break;
    case 'premioDaPorta':
      [74, 81, 86].forEach((n, i) => vidro(ctx, d, n, t + 0.2 + i * 0.07, 1.1, 1));
      break;
    case 'instrumento':
      [62, 66, 69, 74, 81].forEach((n, i) => vidro(ctx, d, n, t + 0.3 + i * 0.1, 1.3, 2.2));
      apresentar(ctx, d, e.id, t + 0.9, 0.13);
      badalada(ctx, d, t + 0.9, 294, 0.6, 3);
      break;
    case 'reflexo':
      // a mesma frase, de trás para a frente
      [81, 74, 69, 66, 62].forEach((n, i) => vidro(ctx, d, n, t + 0.3 + i * 0.13, 1.3, 2.4));
      apresentar(ctx, d, e.id, t + 1.1, 0.16);
      break;
    case 'rachadura':
      sopro(ctx, d, t, 0.4, 0.3, 5000, 1200);
      [93, 88, 96].forEach((n, i) => vidro(ctx, d, n, t + i * 0.03, 1.2, 0.8));
      break;
    case 'furto':
      [79, 74, 70].forEach((n, i) => marimba(ctx, d, n, t + i * 0.07, 0.9));
      break;
    case 'reliquiaAchada':
      [57, 62, 69, 74, 78, 81, 86].forEach((n, i) => vidro(ctx, d, n, t + 0.2 + i * 0.12, 1.4, 2.4));
      badalada(ctx, d, t + 1.05, 294, 0.55, 3);
      break;
    case 'reliquia':
      if (podeTocar('reliquia', 4)) [69, 76, 81].forEach((n, i) => vidro(ctx, d, n, t + i * 0.06, 1.1, 0.9));
      break;
    case 'timbre':
      if (podeTocar('timbre', 2)) [81, 86].forEach((n, i) => vidro(ctx, d, n, t + i * 0.07, 0.8, 0.6));
      break;
    case 'podeDespertar':
      [62, 69, 74].forEach((n, i) => vidro(ctx, d, n, t + i * 0.16, 1.1, 1.8));
      break;
    case 'reliquiaDespertou':
      [50, 57, 62, 69, 74, 81].forEach((n, i) => vidro(ctx, d, n, t + i * 0.09, 1.4, 2.6));
      badalada(ctx, d, t + 0.62, 294, 0.5, 3);
      break;
    case 'acorde':
      // as três notas juntas, e depois abertas
      [62, 66, 69].forEach((n) => vidro(ctx, d, n, t, 1.3, 2.2));
      [74, 78, 81].forEach((n, i) => vidro(ctx, d, n, t + 0.35 + i * 0.1, 1.2, 2.2));
      break;
    case 'porquinho':
      if (podeTocar('porquinho', 4)) [86, 81, 88, 84, 91].forEach((n, i) => vidro(ctx, d, n, t + i * 0.05, 1.2, 0.5));
      break;
    case 'golpeDeRefrao':
      if (!podeTocar('refrao', 0.2)) break;
      tambor(ctx, d, t + 0.27, 1.1, 48);
      sopro(ctx, d, t + 0.27, 0.25, 0.22, 1600, 200);
      vidro(ctx, d, 69, t + 0.27, 1.2, 1);
      break;
    case 'improviso':
      apresentar(ctx, d, e.par[0], t + 0.05, 0.06);
      apresentar(ctx, d, e.par[1], t + 0.2, 0.06);
      tambor(ctx, d, t + 0.29, 1, 56);
      break;
    case 'moedaNoAnel':
      if (podeTocar('moeda', 0.1)) vidro(ctx, d, 93, t, 0.7, 0.3);
      break;
    case 'golpeAnunciado':
      if (pedeSilencio(useJogo.getState().estado)) {
        // um "psiu" comprido no lugar da trombeta
        sopro(ctx, d, t, 0.34, 1.1, 5200, 2600);
        vidro(ctx, d, 57, t, 0.9, 2.4);
        break;
      }
      trombeta(ctx, d, 41, t, 0.5, 1.5);
      trombeta(ctx, d, 42, t + 0.02, 0.5, 1.2);
      tambor(ctx, d, t, 0.9, 48);
      break;
    case 'pergunta':
      if (e.id === 'psiu') {
        sopro(ctx, d, t, 0.34, 1.1, 5200, 2600);
        break;
      }
      // sobe no fim, como quem pergunta
      [64, 67, 74].forEach((n, i) => viola(ctx, d, n, t + i * 0.11, 0.9));
      break;
    case 'resposta':
      if (e.sozinho) viola(ctx, d, 62, t, 0.5);
      else [74, 79, 83].forEach((n, i) => vidro(ctx, d, n, t + i * 0.05, 1.3, 0.7));
      break;
    case 'notaDoCanto':
      badalada(ctx, d, t, freq([65, 72, 79][e.sino]), 0.3, 1.2);
      break;
    case 'acordou':
      sopro(ctx, d, t, 0.12, 0.18, 900, 2200);
      break;
    case 'janela':
      [67, 71, 76].forEach((n, i) => vidro(ctx, d, n, t + 0.9 + i * 0.08, 1.4, 0.7));
      break;
    case 'respostaErrada':
      trombeta(ctx, d, 44, t, 0.3, 1.1);
      tambor(ctx, d, t, 1, 44);
      break;
    case 'deCor':
      [67, 71, 74, 79, 83].forEach((n, i) => vidro(ctx, d, n, t + 0.3 + i * 0.07, 1.3, 1.1));
      break;
    case 'mania':
      if (e.fim === 'comecou') {
        if (e.id === 'fujao') [76, 79, 83].forEach((n, i) => viola(ctx, d, n, t + i * 0.06, 0.35));
        else if (e.id === 'casca') bigorna(ctx, d, t, 0.4, 420);
        else if (e.id === 'ouvido') sopro(ctx, d, t, 0.16, 0.4, 900, 3200);
        else [0, 0.12, 0.24].forEach((q) => badalada(ctx, d, t + q, 880, 0.2, 0.3));
      } else if (e.fim === 'bem') {
        tambor(ctx, d, t, 1, 62);
        if (e.id === 'casca') sopro(ctx, d, t, 0.35, 0.25, 2600, 300);
        [76, 81, 85].forEach((n, i) => vidro(ctx, d, n, t + i * 0.045, 1.5, 0.8));
      } else if (e.id !== 'casca') [62, 57].forEach((n, i) => viola(ctx, d, n, t + i * 0.13, 0.6));
      break;
    case 'canjaChegou':
      // o herói chama: a mesma frase curta, no instrumento dele
      apresentar(ctx, d, e.id, t, 0.16);
      break;
    case 'canja':
      if (e.estrelas === 0) [62, 60].forEach((n, i) => viola(ctx, d, n, t + i * 0.14, 0.6));
      else {
        aplaudir(ctx, d, t, 24 * e.estrelas, 0.7 + e.estrelas * 0.4);
        [62, 66, 69, 74, 78, 81].slice(0, 3 + e.estrelas).forEach((n, i) => vidro(ctx, d, n, t + i * 0.08, 1.3, 1.4));
      }
      break;
    case 'toada':
      [0, 0.16, 0.32].forEach((q, i) => tambor(ctx, d, t + q, 0.7 + i * 0.2, 96 - i * 18));
      break;
    case 'toadaChegou':
      [62, 69, 74, 69].forEach((n, i) => viola(ctx, d, n, t + i * 0.11, 0.9));
      break;
    case 'proeza':
      [67, 71, 74, 79, 83].forEach((n, i) => vidro(ctx, d, n, t + i * 0.08, 1.4, 1.2));
      break;
    case 'golpeInterrompido':
      tambor(ctx, d, t, 1.1, 60);
      [81, 85, 88].forEach((n, i) => vidro(ctx, d, n, t + i * 0.035, 1.6, 0.8));
      break;
    case 'sequenciaAnunciada':
      trombeta(ctx, d, 45, t, 0.3, 1);
      trombeta(ctx, d, 52, t + 0.16, 0.4, 1);
      break;
    case 'defesa':
      bigorna(ctx, d, t, 0.9, 1240);
      vidro(ctx, d, 81, t, 1, 0.4);
      break;
    case 'golpeCamara':
      tambor(ctx, d, t, 1.2, 36);
      sopro(ctx, d, t, 0.4, 0.4, 900, 90, 'lowpass');
      break;
    case 'sequenciaDefendida':
      [69, 74, 78, 81].forEach((n, i) => vidro(ctx, d, n, t + i * 0.05, 1.5, 1));
      tambor(ctx, d, t, 1, 60);
      break;
    case 'camaraVencida':
      [62, 66, 69, 74, 78, 81].forEach((n, i) => vidro(ctx, d, n, t + i * 0.1, 1.5, 2));
      if (e.lutou) apresentar(ctx, d, 'icaro', t + 0.1, 0.12);
      badalada(ctx, d, t + 0.5, e.item.raridade === 'lendario' ? 294 : 196, 0.6, 3);
      break;
    case 'camaraPerdida':
      [53, 50, 45].forEach((n, i) => trombeta(ctx, d, n, t + i * 0.38, i === 2 ? 0.9 : 0.35, 1.2));
      break;
    case 'mercadorChegou':
      [0, 0.22, 0.44].forEach((q, i) => badalada(ctx, d, t + q, [587, 740, 659][i], 0.22, 0.9));
      break;
    case 'mercadorVendeu':
      if (podeTocar('mercadorVendeu', 0.2)) [74, 81, 86].forEach((n, i) => vidro(ctx, d, n, t + i * 0.07, 1.4, 0.8));
      badalada(ctx, d, t + 0.1, 587, 0.25, 1);
      break;
    case 'fundiu': {
      // o martelo, e a peça que esfria cantando: mais notas quanto mais rara
      const notas = [62, 69, 74, 78, 81, 86].slice(0, 2 + RARIDADES.indexOf(e.item.raridade));
      [0, 0.16].forEach((q) => badalada(ctx, d, t + q, 392, 0.3, 0.35));
      notas.forEach((n, i) => vidro(ctx, d, n, t + 0.34 + i * 0.08, 1.4, 1));
      break;
    }
    case 'camarasAbertas':
    case 'chave':
      if (podeTocar('chave', 1)) [81, 88].forEach((n, i) => vidro(ctx, d, n, t + i * 0.09, 1.3, 1));
      break;
    case 'ecoPartiu':
      [81, 78, 74, 69].forEach((n, i) => vidro(ctx, d, n, t + i * 0.18, 1.2, 1.8));
      break;
    case 'expedicaoVoltou':
      apresentar(ctx, d, e.heroi, t, 0.16);
      break;
    case 'sumiu':
      sopro(ctx, d, t, 0.16, 0.45, 2200, 300);
      break;
    case 'reapareceu':
      sopro(ctx, d, t, 0.14, 0.18, 400, 2600);
      vidro(ctx, d, 77, t + 0.05, 1.6, 0.8);
      break;
    case 'nota':
      if (e.certa) badalada(ctx, d, t, freq([65, 72, 79][e.sino]), 0.5, 2);
      else {
        badalada(ctx, d, t, freq([65, 72, 79][e.sino]), 0.25, 0.8);
        badalada(ctx, d, t, freq([65, 72, 79][e.sino]) * 1.06, 0.25, 0.8);
      }
      break;
    case 'melodia':
    case 'notaCheia':
      [65, 69, 72, 76, 77, 81].forEach((n, i) => vidro(ctx, d, n, t + i * 0.06, 1.5, 1.6));
      badalada(ctx, d, t + 0.1, 175, 0.6, 3);
      break;
    case 'memoria':
      (e.completou ? [62, 66, 69, 74, 78, 81, 86] : [74, 69, 78, 81]).forEach((n, i) => vidro(ctx, d, n, t + i * 0.16, 1.4, 2.2));
      break;
    case 'voz':
    case 'desafio':
    case 'cena':
      badalada(ctx, d, t + 0.4, 110, 0.7, 5);
      coro(ctx, d, 57, t + 0.5, 3.5, 1.6);
      coro(ctx, d, 64, t + 0.7, 3.5, 1.3);
      break;
    case 'golpeAcertou':
      tambor(ctx, d, t, 1.1, 38);
      sopro(ctx, d, t, 0.35, 0.5, 700, 90, 'lowpass');
      break;
    case 'chefeEntrou':
      tambor(ctx, d, t, 1.1, 42);
      tambor(ctx, d, t + 0.28, 1.1, 42);
      trombeta(ctx, d, 38, t + 0.1, 1.1, 1.8);
      break;
    case 'novoAndar':
      if (podeTocar('andar', 0.4)) {
        viola(ctx, d, 62, t, 0.6);
        viola(ctx, d, 69, t + 0.09, 0.6);
      }
      break;
    case 'chefeFalhou':
      trombeta(ctx, d, 53, t, 0.35, 1.2);
      trombeta(ctx, d, 50, t + 0.38, 0.35, 1.2);
      trombeta(ctx, d, 45, t + 0.76, 0.9, 1.2);
      break;
    case 'drop':
      if (e.item.raridade === 'comum' || !podeTocar('drop', 0.3)) break;
      {
        const n = { incomum: 2, raro: 3, epico: 4, lendario: 6 }[e.item.raridade];
        for (let i = 0; i < n; i++) vidro(ctx, d, 69 + [0, 4, 7, 12, 16, 19][i], t + i * 0.07, 1, 1);
      }
      break;
    case 'compra':
      if (podeTocar('compra', 0.04)) {
        marimba(ctx, d, 74, t, 0.8);
        marimba(ctx, d, 81, t + 0.05, 0.8);
      }
      break;
    case 'recrutou':
      apresentar(ctx, d, e.id, t, 0.13);
      break;
    case 'promoveu':
      [62, 69, 74, 78, 81, 86].forEach((n, i) => vidro(ctx, d, n, t + i * 0.09, 1.2, 2));
      apresentar(ctx, d, e.id, t + 0.5, 0.13);
      badalada(ctx, d, t + 0.5, 294, 0.6, 3);
      break;
    case 'classe':
      if (e.id === 'sentinela' && podeTocar('sentinela', 1)) [0, 0.09, 0.18, 0.36].forEach((q) => tambor(ctx, d, t + q, 0.8, 62));
      break;
    case 'conquista':
      if (podeTocar('conquista', 1)) [74, 78, 81].forEach((n, i) => marimba(ctx, d, n, t + i * 0.08, 0.7));
      break;
    case 'sino':
      silencioAte = t + 2.6;
      acompanharJogo(useJogo.getState().estado);
      badalada(ctx, d, t + 0.35, 82, 1.5, 8);
      break;
  }
}

function acordar(): void {
  const s = useJogo.getState().estado;
  if (mudo(s)) return;
  if (!mesa) {
    try {
      mesa = montarMesa(new AudioContext({ latencyHint: 'interactive' }));
    } catch {
      return; // navegador sem Web Audio: o jogo segue mudo
    }
    proximo = mesa.ctx.currentTime + 0.1;
    musical = musicaDaLuta(s);
    acompanharJogo(s);
  }
  if (mesa.ctx.state !== 'running' && document.visibilityState === 'visible') void mesa.ctx.resume().catch(() => {});
}

/** Batidas secas e regulares, para medir o atraso do fone. Devolve a hora da primeira, no relógio da página. */
export function baterParaMedir(quantas: number, intervalo: number): number | null {
  if (!mesa || mesa.ctx.state !== 'running') return null;
  const { ctx } = mesa;
  const t = ctx.currentTime + 1.5; // a música some antes
  for (let i = 0; i < quantas; i++) bigorna(ctx, ctx.destination, t + i * intervalo, 1.6, 1240);
  return agoraS() + t - ctx.currentTime + (ctx.outputLatency || 0);
}

/** Liga o som no primeiro toque (os navegadores não deixam antes disso). */
export function iniciarSom(): void {
  for (const ev of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(ev, acordar, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!mesa) return;
    if (document.visibilityState === 'hidden') void mesa.ctx.suspend().catch(() => {});
    else if (!mudo(useJogo.getState().estado)) void mesa.ctx.resume().catch(() => {});
  });
  window.setInterval(agendar, 60);
  ouvir(tocarEfeito);
}
