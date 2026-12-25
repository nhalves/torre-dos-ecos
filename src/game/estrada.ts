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
import type { Amigo, Casa, CidadeId, FraseId, GameState, HeroiId, MoradorId, Noite, NoiteDeAmigo } from './types';

// ---------- O caminho ----------

/** A música da cidade já viajou: as outras escreveram de volta. */
export const estradaAberta = (s: GameState): boolean => pautaAberta(s) && s.musica.daCidade.length > 0;

export const andarDaCidade = (id: CidadeId): number => ANDARES_ESTRADA[CIDADES.findIndex((c) => c.id === id)];

/** Quem já venceu uma noite na cidade nunca perde o caminho até ela. */
export const cidadeAberta = (s: GameState, id: CidadeId): boolean => estradaAberta(s) && (s.estatisticas.andarMaxHistorico >= andarDaCidade(id) || s.estrada.noites[id] > 0);

/** A primeira cidade do caminho em que o grupo ainda não venceu nenhuma noite. */
export const cidadeEsperando = (s: GameState): CidadeDef | null => CIDADES.find((c) => cidadeAberta(s, c.id) && s.estrada.noites[c.id] === 0) ?? null;

// ---------- Como a cidade ouve ----------

/** A afinação fica em casa: na estrada toda frase soa no primeiro ponto. */
const NIVEIS = Object.fromEntries(FRASES.map((f) => [f.id, 1])) as Record<FraseId, number>;

/** O que muda de uma rua para outra. */
export interface Lugar {
  cidade: CidadeId;
  gosta: HeroiId | null;
  ajudas: readonly MoradorId[];
  /** O que a cidade toca nos compassos dela. Sem dizer, o da praça. */
  resposta?: Pauta;
  /** Classes e relíquias que viajaram junto. */
  bagagem: number;
}

/** A música do jeito que a cidade toca, com todas as páginas seguidas. */
export function lida(l: Pick<Lugar, 'cidade' | 'resposta'>, escrita: Pauta): Casa[] {
  const { paginas, escreve, aoContrario, ruas } = CIDADE_POR_ID[l.cidade];
  const dela = l.resposta ?? ruas[RUAS_POR_NOITE - 1].resposta ?? [];
  return Array.from({ length: paginas * PAUTA_COMPASSOS }, (_, k) => {
    const [pagina, i] = [Math.floor(k / PAUTA_COMPASSOS), k % PAUTA_COMPASSOS];
    if (i >= escreve) return dela[i - escreve] ?? '';
    return escrita[pagina * PAUTA_COMPASSOS + (aoContrario ? PAUTA_COMPASSOS - 1 - i : i)] ?? '';
  });
}

/** Quantos compassos a pauta desta cidade tem, contando os que são dela. */
export const tamanhoDaMusica = (cidade: CidadeId): number => CIDADE_POR_ID[cidade].paginas * PAUTA_COMPASSOS;

/** Onde o compasso `k` da música lida está na pauta escrita. */
export const naEscrita = (cidade: CidadeId, k: number): number => (CIDADE_POR_ID[cidade].aoContrario ? PAUTA_COMPASSOS - 1 - k : k);

/** Força de cada frase nesta rua, sobre a que ela tem na torre. `p` já é a música como a cidade lê. */
function forcaNaRua(l: Lugar, p: Pauta, i: number, outra: Pauta): number {
  const id = p[i];
  if (id === '') return 1;
  const { heroi } = FRASE_POR_ID[id];
  const tem = (m: MoradorId) => l.ajudas.includes(m);
  let f = CIDADE_POR_ID[l.cidade].ouvir(p, i, temPausaAntes(p, i), outra);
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

/** O que o compasso `k` da música lida faz nesta rua. O dano aqui é aplauso. */
export function compassoNaRua(l: Lugar, tudo: Pauta, k: number, voltas = 0): Efeito {
  const pagina = (n: number) => tudo.slice(n * PAUTA_COMPASSOS, (n + 1) * PAUTA_COMPASSOS);
  const qual = Math.floor(k / PAUTA_COMPASSOS);
  const paginas = tudo.length / PAUTA_COMPASSOS;
  const outra = paginas > 1 ? pagina((qual + 1) % paginas) : [];
  return efeitoDoCompasso(pagina(qual), k % PAUTA_COMPASSOS, NIVEIS, voltas, undefined, (p, j) => forcaNaRua(l, p, j, outra));
}

/** Aplauso de um compasso: as pessoas batem palma até na pausa. */
const aplausoDe = (l: Lugar, e: Efeito) => (1 + e.dano) * l.bagagem;

/** Aplauso médio da volta inteira. `escrita` é a pauta do jeito que a pessoa vê. */
export function valorNaRua(l: Lugar, escrita: Pauta, voltas = 0): number {
  const tudo = lida(l, escrita);
  return tudo.reduce((t, _, k) => t + aplausoDe(l, compassoNaRua(l, tudo, k, voltas)), 0) / tudo.length;
}

/** Quanto cada compasso escrito rende aqui, na ordem em que a pessoa escreveu. */
export function aplausoPorCompasso(l: Lugar, escrita: Pauta, voltas = 0): number[] {
  const tudo = lida(l, escrita);
  return tudo.map((_, i) => aplausoDe(l, compassoNaRua(l, tudo, naEscrita(l.cidade, i), voltas)));
}

export function bagagem(s: GameState, trio: readonly HeroiId[]): number {
  return 1 + CIDADE_CLASSE * trio.filter((h) => s.classes.caminho[h] !== '').length + CIDADE_RELIQUIA * s.reliquias.usando.length;
}

export const lugarDaNoite = (s: GameState, n: Pick<Noite, 'cidade' | 'trio' | 'rua' | 'ajudas' | 'amigo'>): Lugar => ({ cidade: n.cidade, gosta: ruaDe(n).gosta, ajudas: n.ajudas, resposta: ruaDe(n).resposta, bagagem: n.amigo ? 1 : bagagem(s, n.trio) });

export const ruaDe = (n: Pick<Noite, 'cidade' | 'rua'>): Rua => CIDADE_POR_ID[n.cidade].ruas[n.rua];

/** Aplauso médio por compasso que a rua pede. */
export const pedeARua = (cidade: CidadeId, qual: number, rua: number): number => (CIDADE_POR_ID[cidade].ruas[rua].medida ?? CIDADE_POR_ID[cidade].medida) * NOITE_PEDE[qual] * RUA_PEDE[rua];

const compassosDaRua = (rua: number) => (rua === RUAS_POR_NOITE - 1 ? PRACA_COMPASSOS : RUA_COMPASSOS);

/** Aplauso que enche a barra desta rua. */
export const metaDaRua = (n: Pick<Noite, 'cidade' | 'qual' | 'rua' | 'amigo'>): number => n.amigo?.meta ?? pedeARua(n.cidade, n.qual, n.rua) * compassosDaRua(n.rua);

// ---------- A música que o grupo escreve ----------

/** Frases que este trio sabe tocar. */
export const frasesDoTrio = (s: GameState, trio: readonly HeroiId[]): FraseId[] => frasesConhecidas(s).filter((id) => trio.includes(FRASE_POR_ID[id].heroi));

/** Sem a pessoa, o grupo reveza as frases que sabe e muda só o que mais incomoda a cidade. */
export function musicaDoTrio(s: GameState, cidade: CidadeId, trio: readonly HeroiId[], mudancas = GRUPO_MUDANCAS): Casa[] {
  const sabe = frasesDoTrio(s, trio);
  const { escreve } = CIDADE_POR_ID[cidade];
  const tamanho = tamanhoDaMusica(cidade);
  if (sabe.length === 0) return Array<Casa>(tamanho).fill('');
  const deles = trio.map((h) => sabe.filter((id) => FRASE_POR_ID[id].heroi === h)).filter((l) => l.length > 0);
  let atual: Casa[] = Array.from({ length: tamanho }, (_, i) => {
    if (i % 4 === 0 || i % PAUTA_COMPASSOS >= escreve) return '';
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
    if (i % PAUTA_COMPASSOS >= CIDADE_POR_ID[l.cidade].escreve) continue;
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

const VAZIA: Omit<Noite, 'cidade' | 'trio' | 'escrita' | 'amigo'> = { qual: 0, tocando: [], fase: 'toca', rua: 0, aplauso: 0, resta: 0, posicao: 0, voltas: 0, ajudas: [], oferta: [], palma: 0, palmaVem: 0, palmas: 0, compassos: 0 };

export function comecarNoite(s: GameState, cidade: CidadeId, qual: number, trio: readonly HeroiId[], escrita: Pauta): Noite | null {
  if (s.tentativa || s.camaras.luta || !cidadeAberta(s, cidade) || qual > noiteDaVez(s, cidade) || qual < 0 || !trioValido(trio)) return null;
  return entrarNaRua({ ...VAZIA, cidade, qual, trio: [...trio], escrita: limpar(s, cidade, trio, escrita), amigo: null }, 0);
}

// ---------- A noite de um amigo ----------

/** Quanto aplauso a música dele junta na praça da cidade, sem palma e sem ajuda. */
export function aplausoDoAmigo(s: GameState, { cidade, trio, musica }: NoiteDeAmigo): number {
  let n = entrarNaRua({ ...VAZIA, cidade, trio, escrita: musica, amigo: { id: '', nome: '', meta: Infinity } }, RUAS_POR_NOITE - 1);
  // com a Meia nota a praça demora mais para dormir
  for (let i = 0; i < PRACA_COMPASSOS * 4 && n.fase === 'toca'; i++) n = andarNoite(s, n, COMPASSO_CIDADE_S);
  return n.aplauso;
}

/** Só a praça, com a mesma bagagem para os dois: vence quem escreveu melhor. */
export function desafiarAmigo(s: GameState, a: Amigo, trio: readonly HeroiId[], escrita: Pauta): Noite | null {
  if (s.tentativa || s.camaras.luta || !a.noite || !cidadeAberta(s, a.noite.cidade) || !trioValido(trio)) return null;
  const { cidade } = a.noite;
  return entrarNaRua({ ...VAZIA, cidade, trio: [...trio], escrita: limpar(s, cidade, trio, escrita), amigo: { id: a.id, nome: a.nome, meta: aplausoDoAmigo(s, a.noite) } }, RUAS_POR_NOITE - 1);
}

/** Só fica na pauta o que o trio sabe tocar, nos compassos que são da pessoa. */
export function limpar(s: GameState, cidade: CidadeId, trio: readonly HeroiId[], p: Pauta): Casa[] {
  const sabe = frasesDoTrio(s, trio);
  return limparMusica(cidade, p.map((c) => (c === '' || sabe.includes(c) ? c : '')));
}

/** Os compassos que são da cidade ficam vazios na pauta da pessoa. */
export const limparMusica = (cidade: CidadeId, p: Pauta): Casa[] => Array.from({ length: tamanhoDaMusica(cidade) }, (_, i) => (i % PAUTA_COMPASSOS < CIDADE_POR_ID[cidade].escreve ? (p[i] ?? '') : ''));

function entrarNaRua(n: Noite, rua: number): Noite {
  const tem = (m: MoradorId) => n.ajudas.includes(m);
  const nova: Noite = { ...n, rua, fase: 'toca', posicao: 0, voltas: 0, palma: 0, palmaVem: 0, palmas: 0, compassos: 0, oferta: [], tocando: [] };
  nova.tocando = lida({ cidade: n.cidade, resposta: ruaDe(nova).resposta }, n.escrita);
  nova.resta = compassosDaRua(rua) + (tem('relojoeiro') ? MORADOR_RELOJOEIRO : 0);
  nova.aplauso = tem('carteiro') ? metaDaRua(nova) * MORADOR_CARTEIRO : 0;
  return nova;
}

export const compassoDaNoite = (n: Noite): number => Math.min(PAUTA_COMPASSOS - 1, Math.floor(n.posicao + 1e-9));

/** O mesmo, contando as páginas: a volta par toca a frente, e a ímpar, o verso. */
export const compassoLido = (n: Noite): number => (Math.floor(n.compassos / PAUTA_COMPASSOS) % CIDADE_POR_ID[n.cidade].paginas) * PAUTA_COMPASSOS + compassoDaNoite(n);

/** Onde o compasso que soa está na pauta escrita. */
export const compassoEscrito = (n: Noite): number => naEscrita(n.cidade, compassoLido(n));

/** Passa `dt` segundos. Devolve outra noite; a pausa e as escolhas param o relógio. */
export function andarNoite(s: GameState, antes: Noite, dt: number, sorte: () => number = Math.random): Noite {
  if (antes.fase !== 'toca' || !Number.isFinite(dt) || dt <= 0) return antes;
  const n = { ...antes };
  const l = lugarDaNoite(s, n);
  let falta = dt / COMPASSO_CIDADE_S;
  const meta = metaDaRua(n);
  while (falta > 1e-9) {
    const i = compassoDaNoite(n);
    const e = compassoNaRua(l, n.tocando, compassoLido(n), n.voltas);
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
  const nova = lida({ cidade: n.cidade, resposta: ruaDe(n).resposta }, n.escrita);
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
  return { ...n, escrita: limpar(s, n.cidade, n.trio, escrita) };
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
  const qual = (compassoLido(n) + (cedo ? 1 : 0)) % n.tocando.length;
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
  if (n.fase !== 'ganhou') return s;
  if (n.amigo) {
    const a = s.praca.amigos.find((x) => x.id === n.amigo?.id);
    if (a) a.superou = true;
    return s;
  }
  s.estrada.noites[n.cidade] = Math.max(s.estrada.noites[n.cidade], n.qual + 1);
  s.estrada.mostra = n.cidade;
  return s;
}
