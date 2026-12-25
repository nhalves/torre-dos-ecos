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
  /** A primeira no concerto; a segunda, alguns andares depois. */
  ensina: FraseId[];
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

const BRUNA = DO_GRAVE_AO_AGUDO.indexOf('bruna');
const faltaTambor = (p: readonly Casa[]) => {
  const tambores = p.filter((c) => altura(c) === BRUNA).length;
  const seguidos = p.filter((c, i) => i > 0 && altura(c) === BRUNA && altura(p[i - 1]) === BRUNA).length;
  return Math.max(seguidos, 3 - (tambores - seguidos), 0);
};
const DE_SOPRO = [DO_GRAVE_AO_AGUDO.indexOf('icaro'), DO_GRAVE_AO_AGUDO.indexOf('tome')];

/** Na ordem dos andares: uma a cada cinquenta. Depois da última elas voltam, de duas em duas. */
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
      pedido('Nenhum tambor no último compasso', (p) => (altura(p[p.length - 1]) === BRUNA ? 1 : 0)),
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
  {
    id: 'companhia',
    nome: 'A companhia de Bruna',
    chefe: {
      arte: 'chefe-plateia-companhia', nome: 'A companhia', golpe: 'escudo', golpeNome: 'Posição de sentido',
      golpes: [{ golpe: 'escudo', golpeNome: 'Posição de sentido' }, { golpe: 'silencio', golpeNome: 'Descansar armas' }],
    },
    pedidos: [pedido('Três tambores ou mais, nunca dois seguidos', faltaTambor)],
    fala: 'Capitã! Quarenta presentes. Queremos marchar, mas dá um tempo entre um passo e outro.',
    ensina: ['rufo', 'bumbo'],
  },
  {
    id: 'vizinhos',
    nome: 'Os vizinhos de baixo',
    chefe: {
      arte: 'chefe-plateia-vizinhos', nome: 'Os vizinhos', golpe: 'silencio', golpeNome: 'Vassoura no teto',
      golpes: [{ golpe: 'silencio', golpeNome: 'Vassoura no teto' }, { golpe: 'engolir', golpeNome: 'Olha a hora' }],
    },
    pedidos: [pedido('Nada de sopro: sem trombeta e sem órgão', (p) => p.filter((c) => DE_SOPRO.includes(altura(c))).length)],
    fala: 'Viemos reclamar da trombeta. E do órgão, que é uma trombeta com armário. O resto pode.',
    ensina: ['moda', 'corrente'],
  },
  {
    id: 'cidade',
    nome: 'A cidade',
    chefe: {
      arte: 'chefe-plateia-cidade', nome: 'A cidade', golpe: 'cura', golpeNome: 'Cantar por cima',
      golpes: [{ golpe: 'cura', golpeNome: 'Cantar por cima' }, { golpe: 'escudo', golpeNome: 'Será que é boa?' }],
    },
    pedidos: [
      pedido('Os seis heróis na mesma música', (p) => DO_GRAVE_AO_AGUDO.length - new Set(p.filter((c) => c !== '').map(altura)).size),
      pedido('Uma pausa, para O Silêncio', (p) => Math.max(0, 1 - pausas(p))),
    ],
    fala: 'Veio todo mundo. Desta vez, queremos ouvir os seis.',
    ensina: ['procissao', 'degrau'],
  },
];

/** Uma frase nova em cada um dos primeiros concertos em dupla. */
export const FRASES_DAS_DUPLAS: FraseId[] = ['fundos', 'roda', 'retreta', 'bolso', 'nave', 'tinido'];

/** Quem vem com quem: só combinações em que os dois pedidos cabem na mesma pauta, sem repetir plateia em dois concertos seguidos. */
const DUPLAS = [
  ['madrugada', 'vizinhos'], ['criancas', 'sineiros'], ['madrugada', 'companhia'], ['sineiros', 'cidade'], ['companhia', 'vizinhos'], ['madrugada', 'criancas'],
  ['sineiros', 'vizinhos'], ['madrugada', 'cidade'], ['companhia', 'criancas'], ['madrugada', 'sineiros'], ['criancas', 'vizinhos'], ['companhia', 'sineiros'], ['criancas', 'cidade'],
];

const CACHE = new Map<number, PlateiaDef>();

/** O concerto `i` depois da cidade: duas plateias no mesmo andar, e cada uma traz o primeiro pedido dela. */
export function plateiasJuntas(i: number): PlateiaDef {
  const feita = CACHE.get(i);
  if (feita) return feita;
  const [a, b] = DUPLAS[i % DUPLAS.length].map((id) => PLATEIAS.find((x) => x.id === id)!);
  const nome = `${a.chefe.nome} e ${b.chefe.nome.charAt(0).toLowerCase()}${b.chefe.nome.slice(1)}`;
  const dupla: PlateiaDef = {
    id: `${a.id}+${b.id}`,
    nome,
    chefe: { ...a.chefe, arte: `chefe-plateia-${a.id}-${b.id}`, nome, golpes: [a.chefe.golpes![0], b.chefe.golpes![0]] },
    pedidos: [a.pedidos[0], b.pedidos[0]],
    fala: 'Só tinha uma sala, então viemos juntos. Cada um com o seu pedido.',
    ensina: i < FRASES_DAS_DUPLAS.length ? [FRASES_DAS_DUPLAS[i]] : [],
  };
  CACHE.set(i, dupla);
  return dupla;
}
