// Quem vem ouvir: as plateias dos concertos, o que cada uma pede e as frases que ensina.
import type { Casa, FraseId } from '../types';
import { DO_GRAVE_AO_AGUDO, FRASE_POR_ID } from './frases';
import type { ChefeDef } from './temas';

export interface Pedido {
  texto: string;
  cumpre: (p: readonly Casa[]) => boolean;
}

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
const semRepetir = (p: readonly Casa[]) => {
  const frases = p.filter((c) => c !== '');
  return new Set(frases).size === frases.length;
};
/** Altura do instrumento de quem toca neste compasso (-1 = pausa). */
const altura = (c: Casa) => (c === '' ? -1 : DO_GRAVE_AO_AGUDO.indexOf(FRASE_POR_ID[c].heroi));
const sobeTres = (p: readonly Casa[]) => p.some((c, i) => i + 2 < p.length && c !== '' && altura(c) < altura(p[i + 1]) && altura(p[i + 1]) < altura(p[i + 2]));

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
      { texto: 'Duas pausas ou mais', cumpre: (p) => pausas(p) >= 2 },
      { texto: 'Nenhum tambor no último compasso', cumpre: (p) => altura(p[p.length - 1]) !== DO_GRAVE_AO_AGUDO.indexOf('bruna') },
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
      { texto: 'Nenhuma frase repetida', cumpre: semRepetir },
      { texto: 'No máximo uma pausa', cumpre: (p) => pausas(p) <= 1 },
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
    pedidos: [{ texto: 'Três heróis seguidos, do grave ao agudo', cumpre: sobeTres }],
    fala: 'Sino se toca do maior para o menor. Quero ver se vocês sabem subir uma escada.',
    ensina: ['reunir', 'vidrofino'],
  },
];
