// Eco de um amigo: um código curto leva nome, recorde e grupo de uma pessoa para o jogo da outra. Sem servidor.
import { AMIGO_BONUS, AMIGOS_MAX, NOME_MAX, PAUTA_COMPASSOS } from './config';
import { caminhosDe } from './data/classes';
import { IDS_HEROIS } from './data/herois';
import { clonarEstado } from './estado';
import { pautaAberta, proximaPauta } from './pauta';
import { semanaAtual } from './semana';
import type { Amigo, Casa, ClasseId, EventoJogo, GameState, HeroiId } from './types';

const VERSAO_CODIGO = 1;
/** Com a pauta logo depois da parte fixa: um byte por compasso. */
const VERSAO_COM_MUSICA = 2;
/** O número de cada compasso no código. Só acrescentar no fim: códigos antigos continuam valendo. */
const CASAS: Casa[] = [
  '', 'amem', 'oracao', 'marcha', 'passo', 'alvorada', 'reunir', 'assobio', 'janela', 'troco', 'trinco', 'meianota', 'vidrofino',
  'procissao', 'nave', 'rufo', 'bumbo', 'degrau', 'retreta', 'roda', 'moda', 'bolso', 'fundos', 'corrente', 'tinido',
];
const PREFIXO = 'ECO-';

/** Tira controles e espaços sobrando e corta no tamanho, sem partir um caractere ao meio. */
export function limparNome(nome: string): string {
  return [...nome.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, NOME_MAX).join('').trim();
}

export function novoIdDePraca(rng: () => number = Math.random): string {
  return Array.from({ length: 6 }, () => Math.floor(rng() * 16).toString(16)).join('');
}

function soma(bytes: number[]): number {
  let h = 7;
  for (const b of bytes) h = (h * 31 + b) & 0xffff;
  return h;
}

const doisBytes = (n: number) => {
  const v = Math.min(0xffff, Math.max(0, Math.floor(n)));
  return [v >> 8, v & 255];
};

/** O código que a pessoa manda: quem é, até onde foi, com que grupo, como está na semana e a música dela, se já escreve uma. */
export function codigoDoGrupo(s: GameState, semana: number): string {
  const recorde = Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);
  const jogada = semanaAtual(s, semana);
  // 2 bits por herói: 0 fora do grupo, 1 sem classe, 2 e 3 os dois caminhos
  let grupo = 0;
  for (const id of IDS_HEROIS) {
    const caminho = caminhosDe(id).findIndex((c) => c.id === s.classes.caminho[id]);
    const presente = s.herois[id].nivel > 0 || caminho >= 0 || s.ecoAnterior.herois.includes(id);
    grupo = grupo * 4 + (presente ? 2 + caminho : 0);
  }
  const id = (s.praca.id || '000000').match(/../g)!.map((x) => parseInt(x, 16));
  const musica = pautaAberta(s) ? proximaPauta(s).map((c) => CASAS.indexOf(c)) : [];
  const bytes = [musica.length > 0 ? VERSAO_COM_MUSICA : VERSAO_CODIGO, ...id, ...doisBytes(recorde), ...doisBytes(grupo), ...doisBytes(semana), ...doisBytes(jogada.melhor), ...musica, ...new TextEncoder().encode(limparNome(s.praca.nome))];
  const tudo = [...bytes, ...doisBytes(soma(bytes))];
  return PREFIXO + btoa(String.fromCharCode(...tudo)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export interface CodigoLido {
  id: string;
  nome: string;
  andar: number;
  herois: HeroiId[];
  classes: (ClasseId | '')[]; // na ordem de `herois`
  semana: number;
  melhor: number;
  musica: Casa[]; // vazia = quem mandou ainda não escreve
}

/** Lê um código, mesmo no meio de uma mensagem ou de um link. Null se não houver nenhum válido. */
export function lerCodigo(texto: string): CodigoLido | null {
  for (const [, corpo] of texto.matchAll(/ECO-([A-Za-z0-9_-]{16,160})/g)) {
    try {
      const b = Array.from(atob(corpo.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
      const conteudo = b.slice(0, -2);
      if (conteudo.length < 12 || ![VERSAO_CODIGO, VERSAO_COM_MUSICA].includes(conteudo[0]) || soma(conteudo) !== b[b.length - 2] * 256 + b[b.length - 1]) continue;
      const par = (i: number) => conteudo[i] * 256 + conteudo[i + 1];
      const fimDaMusica = conteudo[0] === VERSAO_COM_MUSICA ? 12 + PAUTA_COMPASSOS : 12;
      const musica = conteudo.slice(12, fimDaMusica).map((n) => CASAS[n] ?? '');
      const nome = limparNome(new TextDecoder().decode(Uint8Array.from(conteudo.slice(fimDaMusica))));
      const grupo = par(6);
      const herois: HeroiId[] = [];
      const classes: (ClasseId | '')[] = [];
      IDS_HEROIS.forEach((h, i) => {
        const v = Math.floor(grupo / 4 ** (IDS_HEROIS.length - 1 - i)) % 4;
        if (v === 0) return;
        herois.push(h);
        classes.push(caminhosDe(h)[v - 2]?.id ?? '');
      });
      if (!nome || herois.length === 0 || par(4) < 1) continue;
      return { id: conteudo.slice(1, 4).map((n) => n.toString(16).padStart(2, '0')).join(''), nome, andar: par(4), herois, classes, semana: par(8), melhor: par(10), musica };
    } catch {
      // não era um código inteiro: tenta o próximo trecho
    }
  }
  return null;
}

export type ResultadoDeAmigo = 'novo' | 'atualizado' | 'invalido' | 'voce' | 'cheio';

/** Guarda quem mandou o código, ou atualiza quem já estava na lista. O primeiro já sobe junto. */
export function receberAmigo(estado: GameState, texto: string): { estado: GameState; resultado: ResultadoDeAmigo; nome: string } {
  const c = lerCodigo(texto);
  if (!c) return { estado, resultado: 'invalido', nome: '' };
  if (c.id === estado.praca.id) return { estado, resultado: 'voce', nome: c.nome };
  const s = clonarEstado(estado);
  const i = s.praca.amigos.findIndex((a) => a.id === c.id);
  if (i < 0 && s.praca.amigos.length >= AMIGOS_MAX) return { estado, resultado: 'cheio', nome: c.nome };
  const recorde = Math.max(s.andarMax, s.estatisticas.andarMaxHistorico);
  const amigo: Amigo = { ...c, passou: recorde > c.andar };
  if (i < 0) s.praca.amigos.push(amigo);
  else s.praca.amigos[i] = amigo;
  if (!s.praca.junto) s.praca.junto = c.id;
  return { estado: s, resultado: i < 0 ? 'novo' : 'atualizado', nome: c.nome };
}

export function tirarAmigo(estado: GameState, id: string): GameState {
  if (!estado.praca.amigos.some((a) => a.id === id)) return estado;
  const s = clonarEstado(estado);
  s.praca.amigos = s.praca.amigos.filter((a) => a.id !== id);
  if (s.praca.junto === id) s.praca.junto = '';
  return s;
}

/** Escolhe de quem é o eco que sobe junto. O mesmo de novo dispensa. */
export function chamarAmigo(estado: GameState, id: string): GameState {
  if (!estado.praca.amigos.some((a) => a.id === id)) return estado;
  const s = clonarEstado(estado);
  s.praca.junto = s.praca.junto === id ? '' : id;
  return s;
}

/** O eco de amigo que está na luta de agora: até o andar aonde ele chegou, e nunca em desafio, câmara ou torre da semana. */
export function amigoJunto(s: GameState): Amigo | null {
  if (!s.praca.junto || s.tentativa || s.desafio !== '' || s.camaras.luta) return null;
  const a = s.praca.amigos.find((x) => x.id === s.praca.junto);
  return a && s.andarAtual <= a.andar ? a : null;
}

/** A ajuda é uma fração do grupo de quem joga, nunca a força do amigo: um código não encurta o jogo de ninguém. */
export const multAmigo = (s: GameState): number => (amigoJunto(s) ? 1 + AMIGO_BONUS : 1);

/** Avisa quem ficou para trás quando o grupo bate o recorde (rascunho mutável). */
export function conferirAmigos(s: GameState, eventos: EventoJogo[]): void {
  if (s.tentativa) return;
  for (const a of s.praca.amigos) {
    if (a.passou || s.andarMax <= a.andar) continue;
    a.passou = true;
    eventos.push({ tipo: 'passouAmigo', nome: a.nome, andar: a.andar });
  }
}

/** Placar da semana entre você e quem mandou código nesta mesma semana, do maior para o menor. */
export function placarDaSemana(s: GameState, semana: number): { id: string; nome: string; andar: number; voce: boolean }[] {
  const meu = semanaAtual(s, semana).melhor;
  const linhas = s.praca.amigos.filter((a) => a.semana === semana && a.melhor > 0).map((a) => ({ id: a.id, nome: a.nome, andar: a.melhor, voce: false }));
  if (meu > 0) linhas.push({ id: 'voce', nome: s.praca.nome || 'Você', andar: meu, voce: true });
  return linhas.sort((a, b) => b.andar - a.andar || Number(b.voce) - Number(a.voce));
}
