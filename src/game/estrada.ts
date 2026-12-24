// A estrada: três heróis tocam em outra cidade, com a música que a pessoa escreveu para ela.
import {
  ANDARES_ESTRADA, CIDADE_CLASSE, CIDADE_RELIQUIA, COMPASSO_CIDADE_S, FRASE_REPETIDA, FRASE_REPETIDA_TINIDO, GRUPO_MUDANCAS, JANELA_VOLTAS_MAX, MORADOR_ALTURA, MORADOR_CACHORRO, MORADOR_CARTEIRO, MORADOR_CORO,
  MORADOR_PADEIRA, MORADOR_RELOJOEIRO, MORADOR_VIZINHA, NOITE_PEDE, NOITES_POR_CIDADE, OFERTA_MORADORES, PALMA_BOA, PALMA_JANELA_PERFEITA_S, PALMA_JANELA_S, PALMA_PERFEITA, PAUTA_COMPASSOS, PRACA_COMPASSOS,
  RUA_COMPASSOS, RUA_FAVORITO, RUA_PEDE, RUAS_POR_NOITE, TRIO,
} from './config';
import { CIDADE_POR_ID, CIDADES, ehGrave, type CidadeDef, type Rua } from './data/cidades';
import { FRASE_POR_ID, FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { MORADORES } from './data/moradores';
import { clonarEstado } from './estado';
import { efeitoDoCompasso, frasesConhecidas, pautaAberta, temPausaAntes, type Efeito, type Pauta } from './pauta';
import type { Casa, CidadeId, FraseId, GameState, HeroiId, MoradorId, Noite } from './types';

// ---------- O caminho ----------

/** A música da cidade já viajou: as outras escreveram de volta. */
export const estradaAberta = (s: GameState): boolean => pautaAberta(s) && s.musica.daCidade.length > 0;

export const andarDaCidade = (id: CidadeId): number => ANDARES_ESTRADA[CIDADES.findIndex((c) => c.id === id)];

export const cidadeAberta = (s: GameState, id: CidadeId): boolean => estradaAberta(s) && s.estatisticas.andarMaxHistorico >= andarDaCidade(id);

/** A cidade que ainda tem noite para vencer, a mais nova primeiro. */
export const cidadeEsperando = (s: GameState): CidadeDef | null => CIDADES.findLast((c) => cidadeAberta(s, c.id) && s.estrada.noites[c.id] === 0) ?? null;

// ---------- Como a cidade ouve ----------

/** A afinação fica em casa: na estrada toda frase soa no primeiro ponto. */
const NIVEIS = Object.fromEntries(FRASES.map((f) => [f.id, 1])) as Record<FraseId, number>;

/** O que muda de uma rua para outra. */
export interface Lugar {
  cidade: CidadeId;
  gosta: HeroiId | null;
  ajudas: readonly MoradorId[];
  /** Classes e relíquias que viajaram junto. */
  bagagem: number;
}

/** Força de cada frase nesta rua, sobre a que ela tem na torre. `p` já é a música como a cidade lê. */
function forcaNaRua(l: Lugar, p: Pauta, i: number): number {
  const id = p[i];
  if (id === '') return 1;
  const { heroi } = FRASE_POR_ID[id];
  const tem = (m: MoradorId) => l.ajudas.includes(m);
  let f = CIDADE_POR_ID[l.cidade].ouvir(p, i, temPausaAntes(p, i));
  if (heroi === l.gosta) f *= RUA_FAVORITO;
  if (tem('menino') && ehGrave(heroi)) f *= 1 + MORADOR_ALTURA;
  if (tem('moca') && !ehGrave(heroi)) f *= 1 + MORADOR_ALTURA;
  if (tem('padeira') && p.findIndex((c) => c !== '') === i) f *= MORADOR_PADEIRA;
  if (tem('vizinha') && p.findIndex((c, j) => c !== '' && p[(j + p.length - 1) % p.length] === '') === i) f *= MORADOR_VIZINHA;
  if (tem('cachorro') && i === p.length - 1) f *= MORADOR_CACHORRO;
  if (tem('coro')) f *= 1 + MORADOR_CORO * new Set(p.filter((c) => c !== '')).size;
  if (tem('vendedora') && p.filter((c) => c === id).length > 1) f /= p.includes('tinido') ? FRASE_REPETIDA_TINIDO : FRASE_REPETIDA;
  return f;
}

/** O que o compasso `i` da música lida faz nesta rua. O dano aqui é aplauso. */
export const compassoNaRua = (l: Lugar, lida: Pauta, i: number, voltas = 0): Efeito => efeitoDoCompasso(lida, i, NIVEIS, voltas, undefined, (p, j) => forcaNaRua(l, p, j));

/** Aplauso de um compasso: as pessoas batem palma até na pausa. */
const aplausoDe = (l: Lugar, e: Efeito) => (1 + e.dano) * l.bagagem;

/** Aplauso médio da volta inteira. `escrita` é a pauta do jeito que a pessoa vê. */
export function valorNaRua(l: Lugar, escrita: Pauta, voltas = 0): number {
  const lida = CIDADE_POR_ID[l.cidade].ler(escrita);
  return lida.reduce((t, _, i) => t + aplausoDe(l, compassoNaRua(l, lida, i, voltas)), 0) / lida.length;
}

/** Quanto cada compasso escrito rende aqui, na ordem em que a pessoa escreveu. */
export function aplausoPorCompasso(l: Lugar, escrita: Pauta, voltas = 0): number[] {
  const { ler } = CIDADE_POR_ID[l.cidade];
  const lida = ler(escrita);
  return ler(lida.map((_, i) => aplausoDe(l, compassoNaRua(l, lida, i, voltas))));
}

export function bagagem(s: GameState, trio: readonly HeroiId[]): number {
  return 1 + CIDADE_CLASSE * trio.filter((h) => s.classes.caminho[h] !== '').length + CIDADE_RELIQUIA * s.reliquias.usando.length;
}

export const lugarDaNoite = (s: GameState, n: Pick<Noite, 'cidade' | 'trio' | 'rua' | 'ajudas'>): Lugar => ({ cidade: n.cidade, gosta: ruaDe(n).gosta, ajudas: n.ajudas, bagagem: bagagem(s, n.trio) });

export const ruaDe = (n: Pick<Noite, 'cidade' | 'rua'>): Rua => CIDADE_POR_ID[n.cidade].ruas[n.rua];

/** Aplauso médio por compasso que a rua pede. */
export const pedeARua = (cidade: CidadeId, qual: number, rua: number): number => CIDADE_POR_ID[cidade].medida * NOITE_PEDE[qual] * RUA_PEDE[rua];

const compassosDaRua = (rua: number) => (rua === RUAS_POR_NOITE - 1 ? PRACA_COMPASSOS : RUA_COMPASSOS);

/** Aplauso que enche a barra desta rua. */
export const metaDaRua = (n: Pick<Noite, 'cidade' | 'qual' | 'rua'>): number => pedeARua(n.cidade, n.qual, n.rua) * compassosDaRua(n.rua);

// ---------- A música que o grupo escreve ----------

/** Frases que este trio sabe tocar. */
export const frasesDoTrio = (s: GameState, trio: readonly HeroiId[]): FraseId[] => frasesConhecidas(s).filter((id) => trio.includes(FRASE_POR_ID[id].heroi));

/** Sem a pessoa, o grupo reveza as frases que sabe e muda só o que mais incomoda a cidade. */
export function musicaDoTrio(s: GameState, cidade: CidadeId, trio: readonly HeroiId[], mudancas = GRUPO_MUDANCAS): Casa[] {
  const sabe = frasesDoTrio(s, trio);
  if (sabe.length === 0) return Array<Casa>(PAUTA_COMPASSOS).fill('');
  const deles = trio.map((h) => sabe.filter((id) => FRASE_POR_ID[id].heroi === h)).filter((l) => l.length > 0);
  let atual: Casa[] = Array.from({ length: PAUTA_COMPASSOS }, (_, i) => {
    if (i % 4 === 0) return '';
    const k = i - 1 - Math.floor(i / 4);
    const l = deles[k % deles.length];
    return l[Math.floor(k / deles.length) % l.length];
  });
  const l: Lugar = { cidade, gosta: null, ajudas: [], bagagem: 1 };
  for (let n = 0; n < mudancas; n++) atual = melhorTroca(l, atual, sabe) ?? atual;
  return atual;
}

/** A troca de um compasso que mais rende aqui, ou null se nenhuma ajuda. */
function melhorTroca(l: Lugar, p: Casa[], sabe: readonly FraseId[]): Casa[] | null {
  let melhor: Casa[] | null = null;
  let valor = valorNaRua(l, p) + 1e-9;
  for (let i = 0; i < p.length; i++) {
    for (const c of ['', ...sabe] as Casa[]) {
      if (c === p[i]) continue;
      const nova = p.map((x, j) => (j === i ? c : x));
      const v = valorNaRua(l, nova);
      if (v > valor) [melhor, valor] = [nova, v];
    }
  }
  return melhor;
}

// ---------- A noite ----------

/** A última noite aberta nesta cidade (as vencidas podem ser tocadas de novo). */
export const noiteDaVez = (s: GameState, cidade: CidadeId): number => Math.min(NOITES_POR_CIDADE - 1, s.estrada.noites[cidade]);

// nível não conta: logo depois de um recomeço a pessoa também pode viajar
const trioValido = (trio: readonly HeroiId[]) => trio.length === TRIO && new Set(trio).size === TRIO && trio.every((h) => IDS_HEROIS.includes(h));

export function comecarNoite(s: GameState, cidade: CidadeId, qual: number, trio: readonly HeroiId[], escrita: Pauta): Noite | null {
  if (s.tentativa || s.camaras.luta || !cidadeAberta(s, cidade) || qual > noiteDaVez(s, cidade) || qual < 0 || !trioValido(trio)) return null;
  const n: Noite = { cidade, qual, trio: [...trio], escrita: limpar(s, trio, escrita), tocando: [], fase: 'toca', rua: 0, aplauso: 0, resta: 0, posicao: 0, voltas: 0, ajudas: [], oferta: [], palma: 0, palmaVem: 0, palmas: 0, compassos: 0 };
  return entrarNaRua(n, 0);
}

/** Só fica na pauta o que o trio sabe tocar. */
export function limpar(s: GameState, trio: readonly HeroiId[], p: Pauta): Casa[] {
  const sabe = frasesDoTrio(s, trio);
  return Array.from({ length: PAUTA_COMPASSOS }, (_, i) => {
    const c = p[i] ?? '';
    return c === '' || sabe.includes(c) ? c : '';
  });
}

function entrarNaRua(n: Noite, rua: number): Noite {
  const tem = (m: MoradorId) => n.ajudas.includes(m);
  const nova: Noite = { ...n, rua, fase: 'toca', posicao: 0, voltas: 0, palma: 0, palmaVem: 0, palmas: 0, compassos: 0, oferta: [], tocando: CIDADE_POR_ID[n.cidade].ler(n.escrita) };
  nova.resta = compassosDaRua(rua) + (tem('relojoeiro') ? MORADOR_RELOJOEIRO : 0);
  nova.aplauso = tem('carteiro') ? metaDaRua(nova) * MORADOR_CARTEIRO : 0;
  return nova;
}

export const compassoDaNoite = (n: Noite): number => Math.min(PAUTA_COMPASSOS - 1, Math.floor(n.posicao + 1e-9));

/** Onde o compasso que soa está na pauta escrita. */
export const compassoEscrito = (n: Noite): number => (n.cidade === 'contramao' ? PAUTA_COMPASSOS - 1 - compassoDaNoite(n) : compassoDaNoite(n));

/** Passa `dt` segundos. Devolve outra noite; a pausa e as escolhas param o relógio. */
export function andarNoite(s: GameState, antes: Noite, dt: number, sorte: () => number = Math.random): Noite {
  if (antes.fase !== 'toca' || !Number.isFinite(dt) || dt <= 0) return antes;
  const n = { ...antes };
  const l = lugarDaNoite(s, n);
  let falta = dt / COMPASSO_CIDADE_S;
  const meta = metaDaRua(n);
  while (falta > 1e-9) {
    const i = compassoDaNoite(n);
    const e = compassoNaRua(l, n.tocando, i, n.voltas);
    const passo = Math.min(falta, i + 1 - n.posicao, e.relogio > 0 ? n.resta / e.relogio : Infinity);
    n.aplauso += passo * aplausoDe(l, e) * (1 + n.palma);
    n.resta = Math.max(0, n.resta - passo * e.relogio);
    n.posicao += passo;
    falta -= passo;
    if (n.aplauso >= meta) return vencerRua(n, sorte);
    if (n.resta <= 1e-9) return { ...n, fase: 'perdeu' };
    if (n.posicao >= i + 1 - 1e-9) {
      n.palma = n.palmaVem;
      n.palmaVem = 0;
      n.compassos++;
      if (i === PAUTA_COMPASSOS - 1) virarVolta(n);
      else n.posicao = i + 1;
    }
  }
  return n;
}

/** Na virada entra o que a pessoa mudou (rascunho mutável). */
function virarVolta(n: Noite): void {
  const nova = CIDADE_POR_ID[n.cidade].ler(n.escrita);
  const igual = nova.every((c, i) => c === n.tocando[i]);
  n.posicao = 0;
  n.voltas = igual ? Math.min(JANELA_VOLTAS_MAX, n.voltas + 1) : 0;
  if (!igual) n.tocando = nova;
}

function vencerRua(n: Noite, sorte: () => number): Noite {
  const cheia = { ...n, aplauso: metaDaRua(n) };
  if (n.rua === RUAS_POR_NOITE - 1) return { ...cheia, fase: 'ganhou' };
  const livres = MORADORES.map((m) => m.id).filter((id) => !n.ajudas.includes(id));
  const oferta: MoradorId[] = [];
  while (oferta.length < OFERTA_MORADORES && livres.length > 0) oferta.push(...livres.splice(Math.floor(sorte() * livres.length), 1));
  return { ...cheia, fase: 'oferta', oferta };
}

export function aceitarAjuda(n: Noite, id: MoradorId): Noite {
  if (n.fase !== 'oferta' || !n.oferta.includes(id)) return n;
  return entrarNaRua({ ...n, ajudas: [...n.ajudas, id] }, n.rua + 1);
}

/** A rua dormiu antes da hora: o grupo toca nela de novo, com as mesmas ajudas. */
export const tentarRuaDeNovo = (n: Noite): Noite => (n.fase === 'perdeu' ? entrarNaRua(n, n.rua) : n);

/** Muda a pauta. A volta que está soando termina antes; parado na rua, já vale. */
export function escreverNaNoite(s: GameState, n: Noite, escrita: Pauta): Noite {
  return { ...n, escrita: limpar(s, n.trio, escrita) };
}

// ---------- A palma ----------

export type Palma = 'perfeita' | 'boa' | 'fora';

/** Segundos até a virada de compasso mais próxima: negativo antes, positivo depois. */
export const desvioDaPalma = (posicao: number): number => (posicao - Math.round(posicao)) * COMPASSO_CIDADE_S;

/** Bater junto com a virada. Vale para o compasso que começa ali, uma vez por compasso. */
export function baterPalma(n: Noite, atraso = 0): { noite: Noite; palma: Palma } {
  const d = desvioDaPalma(n.posicao - atraso / COMPASSO_CIDADE_S);
  const cedo = d < 0;
  if (n.fase !== 'toca' || Math.abs(d) > PALMA_JANELA_S || (cedo ? n.palmaVem : n.palma) !== 0) return { noite: n, palma: 'fora' };
  const palma: Palma = Math.abs(d) <= PALMA_JANELA_PERFEITA_S ? 'perfeita' : 'boa';
  const qual = (compassoDaNoite(n) + (cedo ? 1 : 0)) % PAUTA_COMPASSOS;
  const forca = (palma === 'perfeita' ? PALMA_PERFEITA : PALMA_BOA) * (n.ajudas.includes('sapateiro') ? 2 : 1) * (n.tocando[qual] === 'alvorada' ? 2 : 1);
  return { noite: { ...n, [cedo ? 'palmaVem' : 'palma']: forca, palmas: n.palmas + 1 }, palma };
}

// ---------- O que fica ----------

/** Lembra o trio e a música desta cidade para a próxima visita. */
export function prepararCidade(estado: GameState, cidade: CidadeId, trio: readonly HeroiId[], escrita: Pauta): GameState {
  const { estrada } = estado;
  return { ...estado, estrada: { ...estrada, trios: { ...estrada.trios, [cidade]: [...trio] }, musicas: { ...estrada.musicas, [cidade]: [...escrita] } } };
}

/** Quem vai tocar noutra cidade não luta na torre até voltar. */
export const partir = (estado: GameState, fora: readonly HeroiId[]): GameState => ({ ...estado, estrada: { ...estado.estrada, fora: [...fora] } });

/** O trio da última visita, ou aquele cuja música, escrita pelo próprio grupo, agrada mais. */
export function trioSugerido(s: GameState, cidade: CidadeId): HeroiId[] {
  const antes = s.estrada.trios[cidade];
  if (trioValido(antes)) return antes;
  let melhor: HeroiId[] = IDS_HEROIS.slice(0, TRIO);
  let valor = 0;
  IDS_HEROIS.forEach((a, i) => IDS_HEROIS.slice(i + 1).forEach((b, j) => IDS_HEROIS.slice(i + j + 2).forEach((c) => {
    const trio = [a, b, c];
    const v = valorNaRua({ cidade, gosta: null, ajudas: [], bagagem: 1 }, musicaDoTrio(s, cidade, trio, 0));
    if (trioValido(trio) && v > valor) [melhor, valor] = [trio, v];
  })));
  return melhor;
}

/** Guarda a noite vencida e a música tocada. */
export function guardarNoite(estado: GameState, n: Noite): GameState {
  const s = clonarEstado(estado);
  s.estrada.musicas[n.cidade] = [...n.escrita];
  s.estrada.trios[n.cidade] = [...n.trio];
  if (n.fase === 'ganhou') s.estrada.noites[n.cidade] = Math.max(s.estrada.noites[n.cidade], n.qual + 1);
  return s;
}
