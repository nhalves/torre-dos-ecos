// Os outros seis: o que cada herói calou desceu para o Avesso e ganhou corpo.
import { REFLEXO_ESPERA_S, REFLEXO_FORCA } from '../config';
import type { HeroiId } from '../types';
import { HABILIDADES } from './habilidades';
import type { Fala } from './regente';
import type { ChefeDef } from './temas';

export interface ReflexoDef {
  heroi: HeroiId;
  andar: number;
  chefe: ChefeDef;
  titulo: string;
  falas: Fala[];
}

export const efeitoDoReflexo = (id: HeroiId): string =>
  `${REFLEXO_ESPERA_S} s depois de cada ${HABILIDADES[id].nome}, o reflexo repete a habilidade com ${Math.round(REFLEXO_FORCA * 100)}% da força.`;

/** Na ordem dos andares. O primeiro golpe anunciado é o segundo da lista: o que só falha se ninguém fizer barulho. */
export const REFLEXOS: ReflexoDef[] = [
  {
    heroi: 'bruna',
    andar: 320,
    chefe: {
      arte: 'chefe-reflexo-bruna',
      nome: 'Bruna do Avesso',
      golpe: 'marcha',
      golpeNome: 'Marcar passo no escuro',
      golpes: [{ golpe: 'escudo', golpeNome: 'Fechar a guarda' }, { golpe: 'marcha', golpeNome: 'Marcar passo no escuro', quieto: true }],
    },
    titulo: 'O que Bruna calou',
    falas: [
      { quem: 'reflexo', texto: 'Quarenta soldados com um pé no ar, e você dizendo que estava tudo sob controle.' },
      { quem: 'bruna', texto: 'Alguém tinha que dizer.' },
      { quem: 'reflexo', texto: 'Eu fiquei com a outra parte. A de que você estava com medo.' },
      { quem: 'bruna', texto: 'Pesava muito?' },
      { quem: 'reflexo', texto: 'Só enquanto eu levava sozinha.' },
    ],
  },
  {
    heroi: 'ravi',
    andar: 340,
    chefe: {
      arte: 'chefe-reflexo-ravi',
      nome: 'Ravi do Avesso',
      golpe: 'cortar',
      golpeNome: 'Virar na esquina',
      golpes: [{ golpe: 'cura', golpeNome: 'Voltar outro dia' }, { golpe: 'cortar', golpeNome: 'Virar na esquina', quieto: true }],
    },
    titulo: 'O que Ravi calou',
    falas: [
      { quem: 'reflexo', texto: 'Seu irmão assobia e você responde. Da estrada, sempre da estrada.' },
      { quem: 'ravi', texto: 'De longe é mais fácil.' },
      { quem: 'reflexo', texto: 'Você chegou perto três vezes. Deu meia-volta na esquina.' },
      { quem: 'ravi', texto: 'Não sabia o que dizer depois de tanto tempo.' },
      { quem: 'reflexo', texto: 'Era só dobrar a esquina, Ravi. Da próxima vez eu dobro com você.' },
    ],
  },
  {
    heroi: 'lucia',
    andar: 360,
    chefe: {
      arte: 'chefe-reflexo-lucia',
      nome: 'Lúcia do Avesso',
      golpe: 'silencio',
      golpeNome: 'Prender a nota',
      golpes: [{ golpe: 'escudo', golpeNome: 'Pausa longa' }, { golpe: 'silencio', golpeNome: 'Prender a nota', quieto: true }],
    },
    titulo: 'O que Lúcia calou',
    falas: [
      { quem: 'reflexo', texto: 'Você canta sem parar desde que a voz voltou. Até dormindo.' },
      { quem: 'lucia', texto: 'E se eu parar e ela for embora de novo?' },
      { quem: 'reflexo', texto: 'Então eu seguro. Pausa também é música, está escrita na pauta.' },
      { quem: 'lucia', texto: 'Eu sempre pulei essa parte.' },
      { quem: 'reflexo', texto: 'Eu sei. Eu sou essa parte.' },
    ],
  },
  {
    heroi: 'tome',
    andar: 380,
    chefe: {
      arte: 'chefe-reflexo-tome',
      nome: 'Tomé do Avesso',
      golpe: 'engolir',
      golpeNome: 'Perder a palavra',
      golpes: [{ golpe: 'cura', golpeNome: 'Perguntar de novo' }, { golpe: 'engolir', golpeNome: 'Perder a palavra', quieto: true }],
    },
    titulo: 'O que Tomé calou',
    falas: [
      { quem: 'reflexo', texto: 'Trinta anos conduzindo a oração. Nunca contou que às vezes não vinha resposta.' },
      { quem: 'tome', texto: 'Eles precisavam de alguém com certeza.' },
      { quem: 'reflexo', texto: 'Precisavam de alguém. A certeza foi ideia sua.' },
      { quem: 'tome', texto: 'E você, ouviu alguma coisa aqui deste lado?' },
      { quem: 'reflexo', texto: 'Ouvi você perguntando. Me fez companhia.' },
    ],
  },
  {
    heroi: 'icaro',
    andar: 420,
    chefe: {
      arte: 'chefe-reflexo-icaro',
      nome: 'Ícaro do Avesso',
      golpe: 'engolir',
      golpeNome: 'Só mais um instante',
      golpes: [{ golpe: 'escudo', golpeNome: 'Segurar a posição' }, { golpe: 'engolir', golpeNome: 'Só mais um instante', quieto: true }],
    },
    titulo: 'O que Ícaro calou',
    falas: [
      { quem: 'reflexo', texto: 'Você toca a retirada muito bem agora. Já pediu desculpa pela demora?' },
      { quem: 'icaro', texto: 'A quem?' },
      { quem: 'reflexo', texto: 'Comece por mim. Passei anos com a trombeta na boca.' },
      { quem: 'icaro', texto: 'Desculpe. Eu achei que ainda dava para vencer.' },
      { quem: 'reflexo', texto: 'Pode baixar o braço. Eu baixo junto.' },
    ],
  },
  {
    heroi: 'kira',
    andar: 440,
    chefe: {
      arte: 'chefe-reflexo-kira',
      nome: 'Kira do Avesso',
      golpe: 'furto',
      golpeNome: 'Mão no seu bolso',
      golpes: [{ golpe: 'silencio', golpeNome: 'Dedo nos lábios' }, { golpe: 'furto', golpeNome: 'Mão no seu bolso', quieto: true }],
    },
    titulo: 'O que Kira calou',
    falas: [
      { quem: 'kira', texto: 'Nem tente. Eu sei o que você vai dizer.' },
      { quem: 'reflexo', texto: 'Não ia dizer nada. É o que eu faço.' },
      { quem: 'kira', texto: 'Então veio roubar o quê?' },
      { quem: 'reflexo', texto: 'Uma noite sem vigiar a porta. Essa nem você conseguiu.' },
      { quem: 'kira', texto: 'Com duas talvez dê. Uma dorme e a outra não faz barulho.' },
    ],
  },
];

export const REFLEXO_POR_HEROI = Object.fromEntries(REFLEXOS.map((r) => [r.heroi, r])) as Record<HeroiId, ReflexoDef>;
