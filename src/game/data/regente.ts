import type { HeroiId } from '../types';

export interface Fala {
  /** Fala de herói só aparece se ele estiver no grupo. */
  quem: 'regente' | HeroiId;
  texto: string;
}

export interface CenaDef {
  id: string;
  andar: number; // aparece ao vencer um chefe deste andar em diante, sempre em ordem
  titulo: string;
  falas: Fala[];
}

/** Encontros com a Regente. Nunca trocar um id: eles vão no save. */
export const CENAS: CenaDef[] = [
  {
    id: 'voz',
    andar: 10,
    titulo: 'Uma voz na escada',
    falas: [
      { quem: 'regente', texto: 'Bruna. Desta vez você entrou com o pé esquerdo.' },
      { quem: 'bruna', texto: 'Quem falou? Como sabe o meu nome?' },
      { quem: 'regente', texto: 'Eu sei o nome de todo mundo que sobe. Continue. Você ainda está no compasso.' },
    ],
  },
  {
    id: 'baile',
    andar: 20,
    titulo: 'A dança sem par',
    falas: [
      { quem: 'regente', texto: 'O Conde nunca aprende o final da valsa. Já expliquei tantas vezes.' },
      { quem: 'ravi', texto: 'Tem alguém no fim do salão. De coroa. Não consigo ver o rosto.' },
      { quem: 'regente', texto: 'Procure de novo, Ravi. Você sempre diz isso, e sempre esquece que disse.' },
    ],
  },
  {
    id: 'sino',
    andar: 30,
    titulo: 'O convite para tocar',
    falas: [
      { quem: 'regente', texto: 'O Sino já escuta vocês. Podem tocar quando quiserem. Todos tocam.' },
      { quem: 'bruna', texto: 'E o que acontece depois que ele toca?' },
      { quem: 'regente', texto: 'Vocês voltam para o começo, mais fortes. É a parte boa. Ninguém pergunta quem fica.' },
    ],
  },
  {
    id: 'paginas',
    andar: 50,
    titulo: 'As páginas iguais',
    falas: [
      { quem: 'tome', texto: 'O registro da biblioteca repete os mesmos nomes. Deve ser erro do Arquivista.' },
      { quem: 'regente', texto: 'O Arquivista erra muita coisa. Os nomes, não.' },
      { quem: 'regente', texto: 'Subam mais devagar. Eu gosto de ouvir vocês chegando.' },
    ],
  },
  {
    id: 'rachadura',
    andar: 70,
    titulo: 'Por dentro',
    falas: [
      { quem: 'icaro', texto: 'O ferreiro escreveu que o Sino rachou por dentro. Foi você?' },
      { quem: 'regente', texto: 'Eu estava presa num som que não acabava. Bati para sair.' },
      { quem: 'regente', texto: 'Não sabia que a cidade inteira ia cair no buraco.' },
    ],
  },
  {
    id: 'nuvens',
    andar: 100,
    titulo: 'Acima do teto',
    falas: [
      { quem: 'regente', texto: 'Daqui para cima a torre está em pedaços. Fui eu que segurei cada um no lugar.' },
      { quem: 'lucia', texto: 'A sua voz. Eu conheço essa voz. Eu perdi essa voz.' },
      { quem: 'regente', texto: 'Está bem guardada, Lúcia. As seis estão. Venham buscar no andar 150.' },
    ],
  },
  {
    id: 'verdade',
    andar: 150,
    titulo: 'A Regente',
    falas: [
      { quem: 'regente', texto: 'Eu sou o que ficou aqui na primeira vez que vocês tocaram o Sino. O eco de seis pessoas, com uma coroa em cima.' },
      { quem: 'kira', texto: 'Então o meu nome de verdade está com você.' },
      { quem: 'regente', texto: 'Está. E a marcha, o assobio, a oração, a retirada, a canção. Devolvo um pouco a cada vez que me alcançarem.' },
      { quem: 'bruna', texto: 'E se a gente continuar tocando o Sino?' },
      { quem: 'regente', texto: 'Aí eu ganho companhia. Um dia seremos tantos aqui em cima que o som vai transbordar e descer sozinho até a praça. Toquem, Bruna. Agora vocês sabem para quem.' },
    ],
  },
];

export const CENA_POR_ID = Object.fromEntries(CENAS.map((c) => [c.id, c])) as Record<string, CenaDef>;
