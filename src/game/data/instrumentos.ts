// Os seis instrumentos definitivos, cada um com o guardião que não quer devolvê-lo.
import { decimal } from '../format';
import {
  CAIXA_RUFAR, HARMONICA_ATORDOA_S, HARMONICA_VIDA, HARMONICA_VIDA_NIVEL, HARPA_ADIANTA_NIVEL_S, HARPA_ADIANTA_S, HARPA_CRITICO, MULT_CRITICO, MULT_DEDO_LEVE, MULT_RUFAR,
  ORGAO_MAX_NIVEL_S, ORGAO_MAX_S, REALEJO_OURO, TROMBETA_DANO,
} from '../config';
import type { HeroiId } from '../types';
import type { ChefeDef } from './temas';

export interface InstrumentoDef {
  heroi: HeroiId;
  nome: string;
  /** Com o artigo, para as frases. */
  oNome: string;
  guardiao: ChefeDef;
  /** O que ele faz na afinação `n`. */
  efeito: (n: number) => string;
  historia: string;
}

const num = (v: number) => decimal(Math.round(v * 10) / 10);
const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Na ordem dos andares: um a cada 50, e depois do sexto a volta recomeça. */
export const INSTRUMENTOS: InstrumentoDef[] = [
  {
    heroi: 'bruna',
    nome: 'Caixa de guerra',
    oNome: 'a Caixa de guerra',
    guardiao: { arte: 'chefe-tambormor', nome: 'Tambor-Mor', golpe: 'marcha', golpeNome: 'Marcha forçada' },
    efeito: (n) => `O Rufar multiplica o dano por ${num(MULT_RUFAR + CAIXA_RUFAR * n)}. Se um chefe cai com ele tocando, o Rufar volta na hora.`,
    historia: 'Quarenta nomes riscados na madeira, um por soldado. O Tambor-Mor marchava sozinho com ela para não esquecer nenhum.',
  },
  {
    heroi: 'ravi',
    nome: 'Harpa inteira',
    oNome: 'a Harpa inteira',
    guardiao: { arte: 'chefe-luthier', nome: 'O Luthier', golpe: 'cortar', golpeNome: 'Arrebentar a corda' },
    efeito: (n) => `Cada acerto no anel adianta todas as habilidades em ${num(HARPA_ADIANTA_S + HARPA_ADIANTA_NIVEL_S * n)} s. Na Nota certeira, o crítico vale ${num(MULT_CRITICO + HARPA_CRITICO * n)} vezes o dano.`,
    historia: 'O arco de Ravi sempre foi um pedaço dela. O Luthier guardou o resto por anos, à espera de alguém que notasse a falta.',
  },
  {
    heroi: 'lucia',
    nome: 'Harmônica de vidro',
    oNome: 'a Harmônica de vidro',
    guardiao: { arte: 'chefe-vidro', nome: 'Dama de Vidro', golpe: 'vidro', golpeNome: 'Pele de cristal' },
    efeito: (n) => `Durante o Estilhaço, a vida do chefe racha em três. Cada rachadura arranca ${pct(HARMONICA_VIDA + HARMONICA_VIDA_NIVEL * n)} dela e o atordoa por ${HARMONICA_ATORDOA_S} s.`,
    historia: 'Toca-se com o dedo molhado, bem devagar. A Dama nunca deixou ninguém tentar, com medo de que gostassem mais do som do que dela.',
  },
  {
    heroi: 'tome',
    nome: 'Órgão de tubos',
    oNome: 'o Órgão de tubos',
    guardiao: { arte: 'chefe-organista', nome: 'Organista Surdo', golpe: 'acorde', golpeNome: 'Acorde sem fim' },
    efeito: (n) => `O tempo que sobra no relógio de um chefe passa para o próximo, até ${ORGAO_MAX_S + ORGAO_MAX_NIVEL_S * n} s.`,
    historia: 'O Organista não ouvia havia muito tempo. Tocava com as costas na madeira, para sentir se ainda era música.',
  },
  {
    heroi: 'icaro',
    nome: 'Trombeta da alvorada',
    oNome: 'a Trombeta da alvorada',
    guardiao: { arte: 'chefe-galo', nome: 'Galo de Bronze', golpe: 'noite', golpeNome: 'Adiar a manhã' },
    efeito: (n) => `A Alvorada causa ${pct(TROMBETA_DANO * n)} mais dano. Se derrubar um chefe, volta na metade do tempo.`,
    historia: 'Ficava no alto do quartel, ao lado do Galo. Os dois combinaram que nenhum acordaria a cidade antes do outro. Ainda estão esperando.',
  },
  {
    heroi: 'kira',
    nome: 'Realejo',
    oNome: 'o Realejo',
    guardiao: { arte: 'chefe-realejo', nome: 'Macaco de Corda', golpe: 'furto', golpeNome: 'Passar o chapéu' },
    efeito: (n) => `O Dedo leve paga ${MULT_DEDO_LEVE + REALEJO_OURO * n} vezes mais ouro. Usado em um chefe, também dobra o prêmio da porta em que o grupo está.`,
    historia: 'O realejo só sabe uma música, e é a do nome de Kira. O macaco girou a manivela a vida toda sem saber para quem.',
  },
];

export const INSTRUMENTO_POR_HEROI = Object.fromEntries(INSTRUMENTOS.map((i) => [i.heroi, i])) as Record<HeroiId, InstrumentoDef>;
