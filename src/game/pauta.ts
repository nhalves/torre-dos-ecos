// A música que a pessoa escreve: quando ela toca, o que cada compasso faz na luta e como o grupo escreve sozinho.
import {
  ENTRADA_ATRAS_DO_RECORDE, MEMORIA_BONUS_ENTRADA, PREMIO_CONTRAMAO_ANDARES, PREMIO_OUTRA_MARGEM, PREMIO_TRES_PASSOS,
  BIS_DEPOIS_DA_PRACA, FRASE_BOLSO, FRASE_BUMBO, FRASE_CORRENTE, FRASE_DEGRAU, FRASE_FUNDOS, FRASE_MODA, FRASE_NAVE, FRASE_PROCISSAO, FRASE_REPETIDA_TINIDO, FRASE_RETRETA, FRASE_RODA, FRASE_RUFO, FRASE_TINIDO, PASSO_MAX,
  AMEM_PAUSAS, ANDAR_CONCERTOS, ANDAR_ENTRADA_DIRETA, ANDARES_SEGUNDA_FRASE, ANDAR_REGENTE, COMPASSO_PRESSA_CHEFE, COMPASSO_S, FRACAO_ENTRADA_DIRETA, FRASE_ALVORADA_RECARGA, FRASE_ASSOBIO, FRASE_JANELA, FRASE_JANELA_VOLTA, FRASE_LEVE, FRASE_MARCHA,
  FRASE_NIVEL_MAX, FRASE_ORACAO, FRASE_PASSO, FRASE_POR_NIVEL, FRASE_REPETIDA, FRASE_REUNIR, FRASE_TRINCO, FRASE_TROCO_COPIA, FRASE_VIDRO, INTERVALO_REGENTE, JANELA_VOLTAS_MAX, PAUSA_DOBRA, PAUSA_MARCHA,
  PAUTA_COMPASSOS, PAUTAS_GUARDADAS, VOLTA_CHEFE_S,
} from './config';
import { temCostume } from './costumes';
import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID, FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { FRASES_DAS_DUPLAS, PLATEIAS, plateiasJuntas, type PlateiaDef } from './data/plateias';
import { finalVisto } from './desafios';
import { clonarEstado } from './estado';
import { emExpedicao } from './expedicoes';
import { regiaoCompleta } from './memorias';
import type { Casa, EventoJogo, FraseId, GameState, HeroiId } from './types';

export type Pauta = readonly Casa[];

// ---------- Quando ela toca ----------

/** Os seis instrumentos estão com os donos: dá para escrever para eles. */
export const pautaAberta = (s: GameState): boolean => !s.tentativa && IDS_HEROIS.every((id) => s.instrumentos.niveis[id] > 0);

/** A pauta é a música da luta de agora. As câmaras têm a delas. */
export const musicaToca = (s: GameState): boolean => pautaAberta(s) && !s.camaras.luta;

const sabe = (s: GameState, id: FraseId) => s.musica.frases[id] > 0;
export const frasesConhecidas = (s: GameState): FraseId[] => FRASES.filter((f) => sabe(s, f.id)).map((f) => f.id);

/** A plateia que espera neste andar, ou null. */
export function plateiaDoAndar(andar: number): PlateiaDef | null {
  if (andar < ANDAR_CONCERTOS || andar % INTERVALO_REGENTE !== 0) return null;
  const i = (andar - ANDAR_CONCERTOS) / INTERVALO_REGENTE;
  return PLATEIAS[i] ?? plateiasJuntas(i - PLATEIAS.length);
}

/** A plateia da luta de agora: a barra é de aplauso, e não de vida. */
export const concertoAtual = (s: GameState): PlateiaDef | null => (musicaToca(s) && s.combate.chefeTempoRestante !== null ? plateiaDoAndar(s.andarAtual) : null);

/** O primeiro concerto acima do andar em que o grupo está. */
export function proximoConcerto(s: GameState): { andar: number; plateia: PlateiaDef } {
  const andar = Math.max(ANDAR_CONCERTOS, (Math.floor((s.andarAtual - 1) / INTERVALO_REGENTE) + 1) * INTERVALO_REGENTE);
  return { andar, plateia: plateiaDoAndar(andar)! };
}

export const atende = (plateia: PlateiaDef, p: Pauta): boolean => plateia.pedidos.every((x) => x.cumpre(p));

// ---------- O que cada compasso faz ----------

export interface Efeito {
  dano: number; // somado ao ×1 do grupo
  relogio: number; // velocidade do relógio do chefe
  recarga: number; // velocidade das habilidades
  ouro: number;
  corta: boolean; // golpes anunciados
}

const casa = (p: Pauta, i: number): Casa => p[(i + p.length) % p.length] ?? '';

/** Quem está na estrada não toca, e o compasso dele fica vazio sem contar como pausa. */
type Ausente = (id: HeroiId) => boolean;
const NINGUEM: Ausente = () => false;

/** Fora da torre a mesma frase pode soar mais forte ou mais fraca: vezes a força do compasso `i`. */
export type Ajuste = (p: Pauta, i: number) => number;
const IGUAL: Ajuste = () => 1;

/** Força da frase deste compasso: afinação, repetição e a pausa que veio antes. */
export function forcaDaFrase(p: Pauta, i: number, niveis: Record<FraseId, number>): number {
  const id = casa(p, i);
  if (id === '') return 0;
  const nivel = 1 + FRASE_POR_NIVEL * (Math.max(1, niveis[id]) - 1);
  const repetida = p.filter((c) => c === id).length > 1 ? (p.includes('tinido') ? FRASE_REPETIDA_TINIDO : FRASE_REPETIDA) : 1;
  const pausa = temPausaAntes(p, i) ? (id === 'marcha' ? PAUSA_MARCHA : PAUSA_DOBRA) : 1;
  const rufo = casa(p, i - 1) === 'rufo' ? 1 + FRASE_RUFO : 1;
  return nivel * repetida * pausa * rufo;
}

/** A força da pausa atravessa a Porta dos fundos e chega na frase seguinte. */
export const temPausaAntes = (p: Pauta, i: number): boolean => casa(p, i - 1) === '' || (casa(p, i - 1) === 'fundos' && casa(p, i - 2) === '');

const heroiDe = (c: Casa): HeroiId | null => (c === '' ? null : FRASE_POR_ID[c].heroi);
const alturaDe = (c: Casa): number => (c === '' ? -1 : DO_GRAVE_AO_AGUDO.indexOf(FRASE_POR_ID[c].heroi));

/** Compassos desde a última frase do mesmo herói, dando a volta. */
function desdeOMesmo(p: Pauta, i: number): number {
  let n = 1;
  while (n < p.length && heroiDe(casa(p, i - n)) !== heroiDe(casa(p, i))) n++;
  return n;
}

/** Compassos seguidos sem pausa até este, contando ele. */
function semPausaAte(p: Pauta, i: number): number {
  let n = 0;
  while (n < p.length && casa(p, i - n) !== '') n++;
  return n;
}

/** Dano a mais da própria frase, sem o que ficou no ar das anteriores. */
function danoProprio(p: Pauta, onde: number, niveis: Record<FraseId, number>, voltas: number, fora: Ausente, ajuste: Ajuste): number {
  const i = (onde + p.length) % p.length; // o compasso antes do primeiro é o último
  const id = casa(p, i);
  if (id === '' || fora(FRASE_POR_ID[id].heroi)) return 0;
  const f = forcaDaFrase(p, i, niveis) * ajuste(p, i);
  const pausas = p.filter((c) => c === '').length;
  switch (id) {
    case 'marcha':
      return FRASE_MARCHA * f;
    case 'passo':
      return FRASE_PASSO * f * Math.min(PASSO_MAX, semPausaAte(p, i));
    case 'assobio': {
      const resposta = casa(p, i + p.length / 2);
      return FRASE_ASSOBIO * f * (resposta !== '' && resposta !== id && FRASE_POR_ID[resposta].heroi === 'ravi' ? 2 : 1);
    }
    case 'janela':
      return (FRASE_JANELA + FRASE_JANELA_VOLTA * Math.min(JANELA_VOLTAS_MAX, voltas)) * f;
    case 'vidrofino':
      return FRASE_VIDRO * f;
    case 'oracao':
      return FRASE_ORACAO * f * Math.min(4, pausas);
    case 'trinco':
      return FRASE_TRINCO * f;
    case 'reunir':
      return FRASE_REUNIR * f * new Set(p.filter((c) => c !== '').map((c) => FRASE_POR_ID[c as FraseId].heroi)).size;
    case 'troco':
      // uma cópia de outra cópia não anda a pauta inteira para trás
      return casa(p, i - 1) === 'troco' ? 0 : FRASE_TROCO_COPIA * f * danoProprio(p, i - 1, niveis, voltas, fora, ajuste);
    case 'procissao':
      return FRASE_PROCISSAO * f * desdeOMesmo(p, i);
    case 'nave':
      return FRASE_NAVE * f * (casa(p, i - 1) === '' && casa(p, i + 1) === '' ? 2 : 1);
    case 'bumbo':
      return FRASE_BUMBO * f * (i === 0 ? 2 : 1);
    case 'degrau': {
      const [antes, depois] = [alturaDe(casa(p, i - 1)), alturaDe(casa(p, i + 1))];
      const meu = alturaDe(id);
      return FRASE_DEGRAU * f * (antes >= 0 && antes < meu && depois > meu ? 2 : 1);
    }
    case 'retreta':
      return FRASE_RETRETA * f * (i + 1);
    case 'roda':
      return FRASE_RODA * f * (p[0] !== '' && heroiDe(p[0]) === heroiDe(p[p.length - 1]) ? 2 : 1);
    case 'moda':
      return FRASE_MODA * f * ([-1, 1].some((d) => heroiDe(casa(p, i + d)) === 'lucia') ? 2 : 1);
    case 'fundos':
      return FRASE_FUNDOS * f;
    case 'corrente':
      return FRASE_CORRENTE * f * (pausas === 0 ? 2 : 1);
    case 'tinido':
      return FRASE_TINIDO * f;
    default:
      return FRASE_LEVE * f;
  }
}

/** Tudo que vale durante o compasso `i`. */
export function efeitoDoCompasso(p: Pauta, i: number, niveis: Record<FraseId, number>, voltas: number, fora: Ausente = NINGUEM, ajuste: Ajuste = IGUAL): Efeito {
  const forca = (j: number) => forcaDaFrase(p, j, niveis) * ajuste(p, (j + p.length) % p.length);
  const e: Efeito = { dano: danoProprio(p, i, niveis, voltas, fora, ajuste), relogio: 1, recarga: 1, ouro: 1, corta: false };
  for (const antes of [1, 2]) if (casa(p, i - antes) === 'vidrofino') e.dano += danoProprio(p, i - antes, niveis, voltas, fora, ajuste);
  if (!fora('kira')) for (const antes of [0, 1, 2]) if (casa(p, i - antes) === 'bolso') e.ouro += FRASE_BOLSO * forca(i - antes);
  const id = casa(p, i);
  // a Meia nota do último compasso atravessa a virada
  const ultima = p.length - 1;
  if (!fora('lucia')) {
    if (id === 'meianota') e.relogio /= 1 + forca(i);
    if (i === 0 && casa(p, ultima) === 'meianota') e.relogio /= 1 + forca(ultima);
  }
  if (id === '' || fora(FRASE_POR_ID[id].heroi)) return e;
  const f = forca(i);
  // dois améns dividem o efeito: nenhum dos dois para o relógio
  if (id === 'amem') e.relogio = p.filter((c) => c === '').length >= AMEM_PAUSAS && p.filter((c) => c === 'amem').length === 1 ? 0 : e.relogio / 2;
  else if (id === 'alvorada') e.recarga = 1 + FRASE_ALVORADA_RECARGA * f * (i === ultima ? 2 : 1);
  else if (id === 'troco') e.ouro += f;
  else if (id === 'trinco') e.corta = true;
  return e;
}

const CALADA: Efeito = { dano: 0, relogio: 1, recarga: 1, ouro: 1, corta: false };

const foraDe = (s: GameState): Ausente => (id) => s.herois[id].nivel <= 0 || s.estrada.fora.includes(id) || (s.arvoreEcos.caravana <= 0 && emExpedicao(s, id));

/** O compasso que está soando (0 a 7). */
export const compassoDaVez = (s: GameState): number => Math.min(PAUTA_COMPASSOS - 1, Math.floor(s.musica.posicao + 1e-9));

/** Vidraça: a música salta para o começo do compasso mais forte (rascunho mutável). */
export function saltarParaOForte(s: GameState, eventos: EventoJogo[]): void {
  const { musica } = s;
  if (!musicaToca(s) || musica.tocando.length === 0) return;
  const danos = musica.tocando.map((_, i) => efeitoNaTorre(s, musica.tocando, i).dano);
  musica.posicao = danos.indexOf(Math.max(...danos));
  eventos.push({ tipo: 'compasso', casa: musica.posicao });
}

/** Três Passos: o primeiro de cada três compassos soa mais forte. */
const passoNoLugar: Ajuste = (_, i) => (i % 3 === 0 ? 1 + PREMIO_TRES_PASSOS : 1);

/** O que o compasso faz na torre, já com os costumes que o grupo trouxe da estrada. */
export function efeitoNaTorre(s: GameState, p: Pauta, i: number, voltas = s.musica.voltas): Efeito {
  const e = efeitoDoCompasso(p, i, s.musica.frases, voltas, foraDe(s), temCostume(s, 'trespassos') ? passoNoLugar : IGUAL);
  if (casa(p, i) === '' && temCostume(s, 'outramargem')) e.dano += PREMIO_OUTRA_MARGEM;
  return e;
}

/** Dano médio da volta na torre, em vezes o do grupo sem música. */
export const valorNaTorre = (s: GameState, p: Pauta): number => 1 + p.reduce((t, _, i) => t + efeitoNaTorre(s, p, i).dano, 0) / p.length;

/** O que a música faz na luta neste instante. */
export function musicaAgora(s: GameState): Efeito {
  if (!musicaToca(s) || s.musica.tocando.length === 0) return CALADA;
  return efeitoNaTorre(s, s.musica.tocando, compassoDaVez(s));
}

/** Dano médio da volta inteira, em vezes o dano do grupo sem música. */
export function valorDaPauta(p: Pauta, niveis: Record<FraseId, number>, voltas = 0): number {
  return 1 + p.reduce((t, _, i) => t + efeitoDoCompasso(p, i, niveis, voltas).dano, 0) / p.length;
}

// ---------- A pauta que o grupo escreve ----------

/** Simples e correta: o grupo respira duas vezes e sobe do grave ao agudo, com a frase de cada um que melhor cabe ali. */
function pautaSimples(s: GameState): Casa[] {
  const niveis = s.musica.frases;
  const deles = DO_GRAVE_AO_AGUDO.map((h) => FRASES.filter((f) => f.heroi === h && niveis[f.id] > 0).map((f) => f.id)).filter((l) => l.length > 0);
  const montar = (uma: FraseId[]): Casa[] => ['', ...uma.slice(0, 3), '', ...uma.slice(3), ...Array<Casa>(PAUTA_COMPASSOS).fill('')].slice(0, PAUTA_COMPASSOS) as Casa[];
  const uma = deles.map((l) => l[0]);
  deles.forEach((l, i) => {
    for (const outra of l.slice(1)) if (valorDaPauta(montar(uma.map((f, j) => (j === i ? outra : f))), niveis) > valorDaPauta(montar(uma), niveis)) uma[i] = outra;
  });
  return montar(uma);
}

const falta = (p: Pauta, plateia: PlateiaDef) => plateia.pedidos.reduce((t, x) => t + x.falta(p), 0);

/** Muda a pauta um compasso por vez, sempre o que mais aproxima do pedido e menos custa em dano. */
function consertar(s: GameState, p: Pauta, plateia: PlateiaDef): Casa[] {
  const opcoes: Casa[] = ['', ...frasesConhecidas(s)];
  let atual: Casa[] = [...p];
  for (let passo = 0; passo < p.length && falta(atual, plateia) > 0; passo++) {
    const nota = (c: Casa[]) => valorDaPauta(c, s.musica.frases) - falta(c, plateia) * 1e6;
    let melhor = atual;
    let nela = nota(atual);
    for (let i = 0; i < p.length; i++) {
      for (const o of opcoes) {
        if (o === atual[i]) continue;
        const c = atual.map((y, j) => (j === i ? o : y));
        const n = nota(c);
        if (n > nela) [melhor, nela] = [c, n];
      }
    }
    if (melhor === atual) break;
    atual = melhor;
  }
  return atual;
}

let escrita: { chave: string; casas: Casa[] } | null = null;

/** O que o grupo toca sozinho, já do jeito que a plateia pede. */
export function pautaDoGrupo(s: GameState, plateia: PlateiaDef | null): Casa[] {
  // a mesma conta se repete a cada volta e a cada desenho da tela
  const chave = `${plateia?.id ?? ''}|${FRASES.map((f) => s.musica.frases[f.id]).join()}`;
  if (escrita?.chave !== chave) {
    const simples = pautaSimples(s);
    escrita = { chave, casas: plateia ? consertar(s, simples, plateia) : simples };
  }
  return [...escrita.casas];
}

/** A pauta da pessoa com o mínimo de mudanças para agradar. */
export function adaptarPauta(s: GameState, p: Pauta, plateia: PlateiaDef): Casa[] {
  const minha = consertar(s, p, plateia);
  // com poucas frases conhecidas pode não haver conserto pequeno
  return falta(minha, plateia) === 0 ? minha : pautaDoGrupo(s, plateia);
}

// ---------- A música andando ----------

/** A pauta escolhida para a próxima volta. */
export function proximaPauta(s: GameState): Casa[] {
  const { musica } = s;
  const plateia = concertoAtual(s);
  if (musica.sozinha) return pautaDoGrupo(s, plateia);
  const minha = musica.pautas[musica.ativa];
  // Vira-Folha: das três guardadas, a que agrada quem está ouvindo
  if (plateia && temCostume(s, 'virafolha') && !atende(plateia, minha)) return musica.pautas.find((p) => atende(plateia, p)) ?? minha;
  return minha;
}

/** Do primeiro compasso, com a pauta escolhida (rascunho mutável). */
export function comecarMusica(s: GameState, eventos: EventoJogo[]): void {
  const { musica } = s;
  musica.tocando = [...proximaPauta(s)];
  musica.posicao = 0;
  musica.voltas = 0;
  eventos.push({ tipo: 'compasso', casa: 0 });
}

/** Compassos por segundo: contra um chefe a música corre. */
export const andamentoDaPauta = (s: GameState): number => (s.combate.chefeTempoRestante !== null ? COMPASSO_PRESSA_CHEFE : 1) / COMPASSO_S;

/** Segundos até o próximo compasso: a luta para exatamente ali. */
export function ateOCompasso(s: GameState): number {
  if (!musicaToca(s) || s.musica.tocando.length === 0) return Infinity;
  return (compassoDaVez(s) + 1 - s.musica.posicao) / andamentoDaPauta(s);
}

/** Passa o tempo da música (rascunho mutável). */
export function andarMusica(s: GameState, dt: number, eventos: EventoJogo[]): void {
  if (!musicaToca(s)) return;
  const { musica } = s;
  if (musica.tocando.length === 0) comecarMusica(s, eventos);
  const antes = compassoDaVez(s);
  musica.posicao += dt * andamentoDaPauta(s);
  if (musica.posicao >= PAUTA_COMPASSOS - 1e-9) {
    musica.posicao = Math.max(0, musica.posicao - PAUTA_COMPASSOS) % PAUTA_COMPASSOS;
    const nova = proximaPauta(s);
    const igual = nova.every((c, i) => c === musica.tocando[i]);
    musica.voltas = igual ? Math.min(JANELA_VOLTAS_MAX, musica.voltas + 1) : 0;
    if (!igual) musica.tocando = [...nova];
  }
  if (compassoDaVez(s) !== antes) eventos.push({ tipo: 'compasso', casa: compassoDaVez(s) });
}

// ---------- Aprender e afinar ----------

/** Com o sexto instrumento, cada herói ensina a primeira frase (rascunho mutável). */
export function abrirPauta(s: GameState): boolean {
  if (!pautaAberta(s) || frasesConhecidas(s).length > 0) return false;
  for (const f of FRASES) if (f.primeira) s.musica.frases[f.id] = 1;
  s.musica.pautas = s.musica.pautas.map(() => pautaDoGrupo(s, null));
  return true;
}

/** Um bis afina as frases mais desafinadas da pauta, e depois as outras (rascunho mutável). */
export function afinarNoBis(s: GameState): FraseId[] {
  const { musica } = s;
  const afinou: FraseId[] = [];
  const daPauta = (musica.tocando.length > 0 ? musica.tocando : proximaPauta(s)).filter((c) => c !== '');
  const ordem = [...new Set([...daPauta, ...frasesConhecidas(s)])];
  const nota = (id: FraseId) => (daPauta.includes(id) ? 0 : 100) + musica.frases[id];
  for (let n = musica.daCidade.length > 0 ? BIS_DEPOIS_DA_PRACA : 1; n > 0; n--) {
    const cabem = ordem.filter((id) => musica.frases[id] < FRASE_NIVEL_MAX && !afinou.includes(id));
    if (cabem.length === 0) break;
    const id = cabem.reduce((m, x) => (nota(x) < nota(m) ? x : m));
    musica.frases[id]++;
    afinou.push(id);
  }
  return afinou;
}

/** A plateia aplaudiu de pé: na primeira vez ela ensina uma frase; nas outras, as mais desafinadas da pauta sobem um ponto (rascunho mutável). */
export function ganharConcerto(s: GameState, andar: number, eventos: EventoJogo[]): void {
  const plateia = concertoAtual(s);
  if (!plateia || andar < s.andarMax) return;
  const { musica } = s;
  const novas = plateia.ensina.slice(0, 1).filter((id) => !sabe(s, id));
  for (const id of novas) musica.frases[id] = 1;
  if (!musica.concertos.includes(andar)) musica.concertos.push(andar);
  const afinou = novas.length === 0 ? afinarNoBis(s) : [];
  // a praça passa a cantar o que ouviu
  if (plateia.id === 'cidade') musica.daCidade = [...musica.tocando];
  eventos.push({ tipo: 'concerto', andar, novas, afinou });
}

/** Alguém da plateia alcança o grupo mais acima e ensina a segunda frase, uma por chefe (rascunho mutável). */
export function ganharSegundaFrase(s: GameState, andar: number, eventos: EventoJogo[]): void {
  if (!pautaAberta(s) || andar < s.andarMax || plateiaDoAndar(andar)) return;
  const id = PLATEIAS.find((p, i) => andar >= ANDARES_SEGUNDA_FRASE[i] && sabe(s, p.ensina[0]) && !sabe(s, p.ensina[1]))?.ensina[1];
  if (!id) return;
  s.musica.frases[id] = 1;
  eventos.push({ tipo: 'segundaFrase', id });
}

/** Andar em que cada frase chega. As primeiras de cada herói vêm com a pauta. */
export function andarDaFrase(id: FraseId): number {
  const i = PLATEIAS.findIndex((p) => p.ensina.includes(id));
  if (i >= 0 && PLATEIAS[i].ensina[1] === id) return ANDARES_SEGUNDA_FRASE[i];
  return ANDAR_CONCERTOS + (i >= 0 ? i : PLATEIAS.length + FRASES_DAS_DUPLAS.indexOf(id)) * INTERVALO_REGENTE;
}

// ---------- O que a pessoa muda ----------

/** Depois de mudar a pauta, quem esperava para voltar ao concerto volta logo. */
function voltarLogo(s: GameState): GameState {
  if (s.combate.voltaDano > 0 && plateiaDoAndar(s.andarAtual + 1)) s.combate.voltaEm = Math.min(s.combate.voltaEm, VOLTA_CHEFE_S / 10);
  return s;
}

/** Escreve em uma das três pautas, que passa a ser a que toca. */
export function escreverPauta(estado: GameState, qual: number, p: Pauta): GameState {
  if (!pautaAberta(estado) || qual < 0 || qual >= PAUTAS_GUARDADAS || p.length !== PAUTA_COMPASSOS || p.some((c) => c !== '' && !sabe(estado, c))) return estado;
  const s = clonarEstado(estado);
  s.musica.pautas[qual] = [...p];
  s.musica.ativa = qual;
  s.musica.sozinha = false;
  return voltarLogo(s);
}

/** Troca de pauta, ou devolve a escrita ao grupo. */
export function escolherPauta(estado: GameState, qual: number | 'grupo'): GameState {
  if (!pautaAberta(estado)) return estado;
  const s = clonarEstado(estado);
  s.musica.sozinha = qual === 'grupo';
  if (qual !== 'grupo') s.musica.ativa = Math.min(PAUTAS_GUARDADAS - 1, Math.max(0, qual));
  return voltarLogo(s);
}

// ---------- Entrada direta ----------

/** Andar em que a subida pode começar, ou null. */
export function andarDaEntrada(s: GameState): number | null {
  const recorde = s.estatisticas.andarMaxHistorico;
  if (s.tentativa || recorde <= ANDAR_ENTRADA_DIRETA) return null;
  const atras = ENTRADA_ATRAS_DO_RECORDE - (temCostume(s, 'contramao') ? PREMIO_CONTRAMAO_ANDARES : 0) - (regiaoCompleta(s, 8) ? MEMORIA_BONUS_ENTRADA : 0);
  const perto = Math.max(Math.floor(recorde * FRACAO_ENTRADA_DIRETA), recorde - atras);
  // quem ainda tem voz para buscar não passa por cima dos andares da Regente
  const andar = finalVisto(s) ? perto : Math.min(perto, ANDAR_REGENTE - 1);
  return andar % 10 === 0 ? andar - 1 : andar; // não começa de cara num chefe
}

export const preferirEntrada = (estado: GameState, direto: boolean): GameState => ({ ...estado, musica: { ...estado.musica, direto } });
