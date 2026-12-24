// A música que a pessoa escreve: quando ela toca, o que cada compasso faz na luta e como o grupo escreve sozinho.
import {
  AMEM_PAUSAS, ANDAR_CONCERTOS, ANDAR_ENTRADA_DIRETA, COMPASSO_PRESSA_CHEFE, COMPASSO_S, FRACAO_ENTRADA_DIRETA, FRASE_ALVORADA_RECARGA, FRASE_ASSOBIO, FRASE_JANELA, FRASE_JANELA_VOLTA, FRASE_LEVE, FRASE_MARCHA,
  FRASE_NIVEL_MAX, FRASE_ORACAO, FRASE_PASSO, FRASE_POR_NIVEL, FRASE_REPETIDA, FRASE_REUNIR, FRASE_TRINCO, FRASE_TROCO_COPIA, FRASE_VIDRO, INTERVALO_REGENTE, JANELA_VOLTAS_MAX, PAUSA_DOBRA, PAUSA_MARCHA,
  PAUTA_COMPASSOS, PAUTAS_GUARDADAS, VOLTA_CHEFE_S,
} from './config';
import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID, FRASES } from './data/frases';
import { IDS_HEROIS } from './data/herois';
import { PLATEIAS, type PlateiaDef } from './data/plateias';
import { clonarEstado } from './estado';
import { emExpedicao } from './expedicoes';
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
  return PLATEIAS[((andar - ANDAR_CONCERTOS) / INTERVALO_REGENTE) % PLATEIAS.length];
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

/** Força da frase deste compasso: afinação, repetição e a pausa que veio antes. */
export function forcaDaFrase(p: Pauta, i: number, niveis: Record<FraseId, number>): number {
  const id = casa(p, i);
  if (id === '') return 0;
  const nivel = 1 + FRASE_POR_NIVEL * (Math.max(1, niveis[id]) - 1);
  const repetida = p.filter((c) => c === id).length > 1 ? FRASE_REPETIDA : 1;
  const pausa = casa(p, i - 1) === '' ? (id === 'marcha' ? PAUSA_MARCHA : PAUSA_DOBRA) : 1;
  return nivel * repetida * pausa;
}

/** Compassos seguidos sem pausa até este, contando ele. */
function semPausaAte(p: Pauta, i: number): number {
  let n = 0;
  while (n < p.length && casa(p, i - n) !== '') n++;
  return n;
}

/** Dano a mais da própria frase, sem o que ficou no ar das anteriores. */
function danoProprio(p: Pauta, i: number, niveis: Record<FraseId, number>, voltas: number, fora: Ausente): number {
  const id = casa(p, i);
  if (id === '' || fora(FRASE_POR_ID[id].heroi)) return 0;
  const f = forcaDaFrase(p, i, niveis);
  const pausas = p.filter((c) => c === '').length;
  switch (id) {
    case 'marcha':
      return FRASE_MARCHA * f;
    case 'passo':
      return FRASE_PASSO * f * semPausaAte(p, i);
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
      return casa(p, i - 1) === 'troco' ? 0 : FRASE_TROCO_COPIA * f * danoProprio(p, i - 1, niveis, voltas, fora);
    default:
      return FRASE_LEVE * f;
  }
}

/** Tudo que vale durante o compasso `i`. */
export function efeitoDoCompasso(p: Pauta, i: number, niveis: Record<FraseId, number>, voltas: number, fora: Ausente = NINGUEM): Efeito {
  const e: Efeito = { dano: danoProprio(p, i, niveis, voltas, fora), relogio: 1, recarga: 1, ouro: 1, corta: false };
  for (const antes of [1, 2]) if (casa(p, i - antes) === 'vidrofino') e.dano += danoProprio(p, i - antes, niveis, voltas, fora);
  const id = casa(p, i);
  // a Meia nota do último compasso atravessa a virada
  const ultima = p.length - 1;
  if (!fora('lucia')) {
    if (id === 'meianota') e.relogio /= 1 + forcaDaFrase(p, i, niveis);
    if (i === 0 && casa(p, ultima) === 'meianota') e.relogio /= 1 + forcaDaFrase(p, ultima, niveis);
  }
  if (id === '' || fora(FRASE_POR_ID[id].heroi)) return e;
  const f = forcaDaFrase(p, i, niveis);
  // dois améns dividem o efeito: nenhum dos dois para o relógio
  if (id === 'amem') e.relogio = p.filter((c) => c === '').length >= AMEM_PAUSAS && p.filter((c) => c === 'amem').length === 1 ? 0 : e.relogio / 2;
  else if (id === 'alvorada') e.recarga = 1 + FRASE_ALVORADA_RECARGA * f * (i === ultima ? 2 : 1);
  else if (id === 'troco') e.ouro = 1 + f;
  else if (id === 'trinco') e.corta = true;
  return e;
}

const CALADA: Efeito = { dano: 0, relogio: 1, recarga: 1, ouro: 1, corta: false };

const foraDe = (s: GameState): Ausente => (id) => s.herois[id].nivel <= 0 || (s.arvoreEcos.caravana <= 0 && emExpedicao(s, id));

/** O compasso que está soando (0 a 7). */
export const compassoDaVez = (s: GameState): number => Math.min(PAUTA_COMPASSOS - 1, Math.floor(s.musica.posicao + 1e-9));

/** O que a música faz na luta neste instante. */
export function musicaAgora(s: GameState): Efeito {
  if (!musicaToca(s) || s.musica.tocando.length === 0) return CALADA;
  return efeitoDoCompasso(s.musica.tocando, compassoDaVez(s), s.musica.frases, s.musica.voltas, foraDe(s));
}

/** Dano médio da volta inteira, em vezes o dano do grupo sem música. */
export function valorDaPauta(p: Pauta, niveis: Record<FraseId, number>, voltas = 0): number {
  return 1 + p.reduce((t, _, i) => t + efeitoDoCompasso(p, i, niveis, voltas).dano, 0) / p.length;
}

// ---------- A pauta que o grupo escreve ----------

/** Simples e correta: o grupo respira duas vezes e sobe do grave ao agudo, com a frase de cada um que melhor cabe ali. */
export function pautaDoGrupo(s: GameState, plateia: PlateiaDef | null): Casa[] {
  const niveis = s.musica.frases;
  const deles = DO_GRAVE_AO_AGUDO.map((h) => FRASES.filter((f) => f.heroi === h && niveis[f.id] > 0).map((f) => f.id)).filter((l) => l.length > 0);
  const montar = (uma: FraseId[]): Casa[] => {
    const cheia = plateia?.id === 'criancas' ? frasesConhecidas(s).find((f) => !uma.includes(f)) : undefined;
    return ['', ...uma.slice(0, 3), cheia ?? '', ...uma.slice(3), ...Array<Casa>(PAUTA_COMPASSOS).fill('')].slice(0, PAUTA_COMPASSOS) as Casa[];
  };
  const uma = deles.map((l) => l[0]);
  deles.forEach((l, i) => {
    if (l.length > 1 && valorDaPauta(montar(uma.map((f, j) => (j === i ? l[1] : f))), niveis) > valorDaPauta(montar(uma), niveis)) uma[i] = l[1];
  });
  return montar(uma);
}

/** Muda o mínimo da pauta para a plateia gostar: a melhor entre as que ficam mais perto da original. */
export function adaptarPauta(s: GameState, p: Pauta, plateia: PlateiaDef): Casa[] {
  if (atende(plateia, p)) return [...p];
  const opcoes: Casa[] = ['', ...frasesConhecidas(s)];
  let candidatas: Casa[][] = [[...p]];
  for (let passo = 0; passo < 3; passo++) {
    const novas: Casa[][] = [];
    for (const c of candidatas)
      for (let i = 0; i < c.length; i++) for (const o of opcoes) if (c[i] !== o) novas.push(c.map((x, j) => (j === i ? o : x)));
    const servem = novas.filter((c) => atende(plateia, c));
    const nota = (c: Casa[]) => valorDaPauta(c, s.musica.frases) + plateia.pedidos.filter((x) => x.cumpre(c)).length * 1000;
    if (servem.length > 0) return servem.reduce((m, c) => (nota(c) > nota(m) ? c : m));
    candidatas = novas.sort((a, b) => nota(b) - nota(a)).slice(0, 30);
  }
  return pautaDoGrupo(s, plateia);
}

// ---------- A música andando ----------

/** A pauta escolhida para a próxima volta. */
export function proximaPauta(s: GameState): Casa[] {
  const { musica } = s;
  return musica.sozinha ? pautaDoGrupo(s, concertoAtual(s)) : musica.pautas[musica.ativa];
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

/** A plateia aplaudiu de pé: na primeira vez ela ensina duas frases; nas outras, a mais desafinada da pauta sobe um ponto (rascunho mutável). */
export function ganharConcerto(s: GameState, andar: number, eventos: EventoJogo[]): void {
  const plateia = concertoAtual(s);
  if (!plateia || andar < s.andarMax) return;
  const { musica } = s;
  const novas = plateia.ensina.filter((id) => !sabe(s, id));
  for (const id of novas) musica.frases[id] = 1;
  if (!musica.concertos.includes(andar)) musica.concertos.push(andar);
  let afinou: FraseId | null = null;
  if (novas.length === 0) {
    const daPauta = musica.tocando.filter((c) => c !== '');
    afinou = [...new Set([...daPauta, ...frasesConhecidas(s)])].filter((id) => musica.frases[id] < FRASE_NIVEL_MAX).reduce<FraseId | null>((m, id) => (m === null || (daPauta.includes(id) && musica.frases[id] < musica.frases[m]) ? id : m), null);
    if (afinou) musica.frases[afinou]++;
  }
  eventos.push({ tipo: 'concerto', andar, novas, afinou });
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
  if (!pautaAberta(s) || recorde <= ANDAR_ENTRADA_DIRETA) return null;
  const andar = Math.floor(recorde * FRACAO_ENTRADA_DIRETA);
  return andar % 10 === 0 ? andar - 1 : andar; // não começa de cara num chefe
}

export const preferirEntrada = (estado: GameState, direto: boolean): GameState => ({ ...estado, musica: { ...estado.musica, direto } });
