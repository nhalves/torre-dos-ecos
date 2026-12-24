// Quem vem ouvir: as plateias dos concertos, o que cada uma pede e as frases que ensina.
import type { Casa, FraseId } from '../types';
import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID } from './frases';
import type { ChefeDef } from './temas';

export interface Pedido {
  texto: string;
  /** Quantos compassos ainda precisam mudar para ela gostar. */
  falta: (p: readonly Casa[]) => number;
  cumpre: (p: readonly Casa[]) => boolean;
}

const pedido = (texto: string, falta: Pedido['falta']): Pedido => ({ texto, falta, cumpre: (p) => falta(p) === 0 });

export interface PlateiaDef {
  id: string;
  nome: string;
  /** Aparece no lugar do chefe. */
  chefe: ChefeDef;
  pedidos: Pedido[];
  /** O que ela diz quando o concerto começa. */
  fala: string;
  ensina: [FraseId, FraseId];
}

const pausas = (p: readonly Casa[]) => p.filter((c) => c === '').length;
const repetidas = (p: readonly Casa[]) => {
  const frases = p.filter((c) => c !== '');
  return frases.length - new Set(frases).size;
};
/** Altura do instrumento de quem toca neste compasso (-1 = pausa). */
const altura = (c: Casa) => (c === '' ? -1 : DO_GRAVE_AO_AGUDO.indexOf(FRASE_POR_ID[c].heroi));
/** Dos três compassos a partir de cada um, quantos trocar para subirem do grave ao agudo. */
const faltaSubir = (p: readonly Casa[]) => {
  let menos = 3;
  for (let i = 0; i + 2 < p.length; i++) {
    const [a, b, c] = [altura(p[i]), altura(p[i + 1]), altura(p[i + 2])];
    const agudo = DO_GRAVE_AO_AGUDO.length - 1;
    const temA = a >= 0 && a <= agudo - 2;
    const temB = b >= 1 && b <= agudo - 1;
    const temC = c >= 2;
    if (temA && temC && a < b && b < c) return 0;
    if ((temA && temB && a < b) || (temB && temC && b < c) || (temA && temC && c - a >= 2)) menos = 1;
    else if (temA || temB || temC) menos = Math.min(menos, 2);
  }
  return menos;
};

/** Na ordem dos andares: uma a cada cinquenta, e depois da terceira elas voltam para o bis. */
export const PLATEIAS: PlateiaDef[] = [
  {
    id: 'madrugada',
    nome: 'A madrugada',
    chefe: {
      arte: 'chefe-plateia-madrugada', nome: 'A madrugada', golpe: 'silencio', golpeNome: 'Bocejo comprido',
      golpes: [{ golpe: 'silencio', golpeNome: 'Bocejo comprido' }, { golpe: 'cura', golpeNome: 'Cochilar no meio' }],
    },
    pedidos: [
      pedido('Duas pausas ou mais', (p) => Math.max(0, 2 - pausas(p))),
      pedido('Nenhum tambor no último compasso', (p) => (altura(p[p.length - 1]) === DO_GRAVE_AO_AGUDO.indexOf('bruna') ? 1 : 0)),
    ],
    fala: 'Baixinho, por favor. Metade da rua acabou de pegar no sono.',
    ensina: ['oracao', 'janela'],
  },
  {
    id: 'criancas',
    nome: 'As crianças',
    chefe: {
      arte: 'chefe-plateia-criancas', nome: 'As crianças', golpe: 'engolir', golpeNome: 'Já acabou?',
      golpes: [{ golpe: 'engolir', golpeNome: 'Já acabou?' }, { golpe: 'escudo', golpeNome: 'Todo mundo falando junto' }],
    },
    pedidos: [
      pedido('Nenhuma frase repetida', repetidas),
      pedido('No máximo uma pausa', (p) => Math.max(0, pausas(p) - 1)),
    ],
    fala: 'Essa a gente já ouviu! Toca outra! Agora outra!',
    ensina: ['passo', 'trinco'],
  },
  {
    id: 'sineiros',
    nome: 'Os sineiros',
    chefe: {
      arte: 'chefe-plateia-sineiros', nome: 'Os sineiros', golpe: 'escudo', golpeNome: 'Cruzar os braços',
      golpes: [{ golpe: 'escudo', golpeNome: 'Cruzar os braços' }, { golpe: 'engolir', golpeNome: 'Olhar o relógio' }],
    },
    pedidos: [pedido('Três heróis seguidos, do grave ao agudo', faltaSubir)],
    fala: 'Sino se toca do maior para o menor. Quero ver se vocês sabem subir uma escada.',
    ensina: ['reunir', 'vidrofino'],
  },
];
