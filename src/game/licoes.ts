// O tutorial: lições dentro da luta, uma por vez, do primeiro toque à primeira nota da partitura.
import { esperandoChefe } from './combate';
import { compassoAtivo } from './compasso';
import { NOS_ECO } from './data/arvore';
import { IDS_HEROIS } from './data/herois';
import { IDS_CONSTRUCOES } from './data/construcoes';
import { HABILIDADES } from './data/habilidades';
import { habilidadeAprendida, semHabilidades } from './habilidades';
import { lutando, ofertaHeroi } from './herois';
import { efeitoItem } from './itens';
import { podeComprarNo } from './partitura';
import { prestigioLiberado } from './prestigio';
import { escolhasPendentes } from './refroes';
import { melhorCompra } from './sugestao';
import type { GameState } from './types';

export type LicaoId =
  | 'toque' | 'nivel' | 'anel' | 'ravi' | 'habilidade' | 'chefe' | 'peca' | 'pecaMelhor' | 'refrao'
  | 'perdeuPeca' | 'perdeuRefrao' | 'perdeuHabilidade' | 'perdeuNivel' | 'sino' | 'vila' | 'partitura';

export interface Licao {
  texto: string;
  /** O botão que acende: ver `data-luz` em cena.css. */
  luz?: 'melhor' | 'ravi' | 'habilidade' | 'refroes' | 'sino' | 'partitura';
  /** Botão dentro da própria lição. */
  acao?: 'vestir' | 'pular' | 'chamar';
}

export const LICOES: Record<LicaoId, Licao> = {
  toque: { texto: 'Toque no monstro para ajudar Bruna', acao: 'pular' },
  nivel: { texto: 'Gaste o ouro aqui: Bruna fica mais forte', luz: 'melhor' },
  anel: { texto: 'Toque quando o anel fechar no círculo' },
  ravi: { texto: 'Ravi quer subir com você', luz: 'ravi', acao: 'chamar' },
  habilidade: { texto: 'Habilidade pronta: toque no botão colorido', luz: 'habilidade' },
  chefe: { texto: 'Chefe tem relógio: vença antes que ele acabe' },
  peca: { texto: 'Você ganhou uma peça. Vista para bater mais forte', acao: 'vestir' },
  pecaMelhor: { texto: 'Chegou uma peça melhor que a em uso', acao: 'vestir' },
  refrao: { texto: 'Escolha uma carta: ela muda uma regra até o Sino', luz: 'refroes' },
  perdeuPeca: { texto: 'O tempo acabou, e nada se perdeu. Vista a peça nova', acao: 'vestir' },
  perdeuRefrao: { texto: 'O tempo acabou, e nada se perdeu. Escolha um refrão', luz: 'refroes' },
  perdeuHabilidade: { texto: 'O tempo acabou, e nada se perdeu. Use a habilidade no chefe', luz: 'habilidade' },
  perdeuNivel: { texto: 'O tempo acabou, e nada se perdeu. Junte ouro e compre níveis', luz: 'melhor' },
  sino: { texto: 'Toque o Sino: a subida recomeça e o grupo volta mais forte', luz: 'sino' },
  vila: { texto: 'A Fogueira da Vila rende ouro sozinha, até com o jogo fechado' },
  partitura: { texto: 'Você ganhou Ecos. Na aba Sino, escreva a primeira nota', luz: 'partitura' },
};

/** A lista de Configurações, para rever. */
export const LICOES_PARA_REVER: { nome: string; texto: string }[] = [
  { nome: 'Tocar', texto: 'O grupo luta sozinho. Cada toque no monstro ajuda.' },
  { nome: 'Comprar níveis', texto: 'O botão dourado embaixo já escolhe a melhor compra para o seu ouro.' },
  { nome: 'Cuidar da Vila', texto: 'As construções rendem ouro o tempo todo, até com o jogo fechado.' },
  { nome: 'Acertar o anel', texto: 'Toque quando o anel fechar no círculo. O golpe sai bem mais forte.' },
  { nome: 'Chamar heróis', texto: 'O rosto com o sinal de mais é o próximo. Junte o ouro e toque nele.' },
  { nome: 'Usar habilidades', texto: 'Cada herói aprende a dele no nível 10. O botão colorido está pronto.' },
  { nome: 'Vencer chefes', texto: 'Eles têm relógio. Quando prepararem o golpe, acerte o anel ou use uma habilidade.' },
  { nome: 'Vestir peças', texto: 'Chefes sempre deixam uma. Na Mochila, "Equipar melhores" resolve em um toque.' },
  { nome: 'Escolher refrões', texto: 'São cartas que mudam uma regra até o próximo Sino. Não há escolha errada.' },
  { nome: 'Perder e voltar', texto: 'Perder não tira nada. Vista peças, escolha refrões, compre níveis e tente de novo.' },
  { nome: 'Tocar o Sino', texto: 'A partir do andar 30, recomeçar a subida traz Ecos, que deixam o grupo mais forte para sempre.' },
  { nome: 'Gastar os Ecos', texto: 'Na aba Sino, cada nota escrita na partitura é uma melhoria que fica. Eco gasto continua valendo.' },
];

/** Alguma peça da mochila é melhor que uma em uso, ou cabe em um lugar vazio. */
export function temPecaMelhor(s: GameState): boolean {
  return s.inventario.some((i) => IDS_HEROIS.some((id) => {
    if (s.herois[id].nivel <= 0) return false;
    const atual = s.herois[id].equip[i.slot];
    return !atual || efeitoItem(i) > efeitoItem(atual);
  }));
}

export const alguemVestido = (s: GameState): boolean => IDS_HEROIS.some((id) => Object.values(s.herois[id].equip).some((i) => i !== null));

/** As lições valem só na primeira subida da vida, e quem já sabe jogar pode desligar. */
export const licoesLigadas = (s: GameState): boolean => s.configuracoes.licoes && s.estatisticas.prestigios === 0 && s.metal.refundicoes === 0 && !s.tentativa && !s.camaras.luta && s.desafio === '';

const nuncaUsouHabilidade = (s: GameState): boolean => s.estatisticas.habilidadesUsadas === 0 && !s.configuracoes.habilidadesAuto && !semHabilidades(s);

/** Depois do primeiro Sino falta uma lição só: para que servem os Ecos. */
const faltaPrimeiraNota = (s: GameState): boolean =>
  s.configuracoes.licoes && s.estatisticas.prestigios === 1 && s.metal.refundicoes === 0 && !s.tentativa && !s.camaras.luta && s.desafio === '' &&
  s.combate.chefeTempoRestante === null && s.combate.aviso <= 0 &&
  NOS_ECO.every((n) => s.arvoreEcos[n.id] === 0) && NOS_ECO.some((n) => podeComprarNo(s, n.id));

/** Uma lição por vez, e só enquanto a pessoa ainda não fez aquilo. A que destrava a luta vem primeiro. */
export function licaoAtual(s: GameState): LicaoId | null {
  if (faltaPrimeiraNota(s)) return 'partitura';
  if (!licoesLigadas(s)) return null;
  const e = s.estatisticas;
  const c = s.combate;
  if (e.toques < 3 && s.andarMax < 5) return 'toque';
  // golpe chegando: a dica de interromper é mais urgente
  if (c.aviso > 0) return null;
  const pecaMelhor = temPecaMelhor(s);
  const semRefrao = escolhasPendentes(s) > 0;
  const naLuta = IDS_HEROIS.filter((id) => habilidadeAprendida(s, id) && lutando(s, id));
  if (esperandoChefe(s) && c.voltaDano > 0) {
    if (pecaMelhor) return 'perdeuPeca';
    if (semRefrao) return 'perdeuRefrao';
    if (naLuta.length > 0 && nuncaUsouHabilidade(s)) return 'perdeuHabilidade';
    if (e.chefesFalhados <= 2) return 'perdeuNivel';
  }
  if (nuncaUsouHabilidade(s) && naLuta.some((id) => !HABILIDADES[id].soChefe)) return 'habilidade';
  if (c.chefeTempoRestante !== null) return e.chefesDerrotados === 0 ? 'chefe' : null;
  if (pecaMelhor) return alguemVestido(s) ? 'pecaMelhor' : 'peca';
  if (semRefrao && s.refroes.meus.length === 0) return 'refrao';
  if (prestigioLiberado(s)) return 'sino';
  if (s.herois.ravi.nivel === 0 && ofertaHeroi(s, 'ravi', 1).podeComprar) return 'ravi';
  if (e.niveisComprados < 2) {
    const compra = melhorCompra(s);
    if (compra?.podeComprar && compra.tipo === 'heroi' && compra.id === 'bruna') return 'nivel';
  }
  if (s.construcoes.fogueira > 0 && IDS_CONSTRUCOES.reduce((n, id) => n + s.construcoes[id], 0) < 3) return 'vila';
  if (e.perfeitos < 3 && compassoAtivo(s)) return 'anel';
  return null;
}

export const luzDaLicao = (s: GameState): string | undefined => {
  const id = licaoAtual(s);
  return id ? LICOES[id].luz : undefined;
};
