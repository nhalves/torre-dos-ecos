// O Dia Seguinte: lá em cima a noite da festa ainda não tinha acabado. Gente que ficou acordada esperando a manhã.
import type { CenaDef } from './regente';
import type { FiguraDoTeatro } from './teatro';

/** Na ordem dos andares, uma por chefe. */
export const VIZINHANCA: FiguraDoTeatro[] = [
  { pergunta: 'canto', chefe: { arte: 'chefe-manha-galo', nome: 'Galo Atrasado', golpe: 'silencio', golpeNome: 'Cantar fora de hora' }, titulo: 'Repita o canto', oQueFaz: 'Canta algumas notas, uma vez só. Toque os sinos na mesma ordem.' },
  { pergunta: 'replica', chefe: { arte: 'chefe-manha-chaleira', nome: 'Dona Chaleira', golpe: 'cura', golpeNome: 'Completar a água' }, titulo: 'Abane no compasso', oQueFaz: 'Espera você acertar o anel algumas vezes. Errar o tempo desfaz um acerto.' },
  { pergunta: 'psiu', chefe: { arte: 'chefe-manha-vizinha', nome: 'Vizinha do Corredor', golpe: 'escudo', golpeNome: 'Fechar a porta' }, titulo: 'Tem criança dormindo', oQueFaz: 'Pede silêncio por uns segundos. Qualquer toque recomeça a contagem.' },
  { pergunta: 'deixa', chefe: { arte: 'chefe-manha-carteiro', nome: 'Carteiro Adiantado', golpe: 'engolir', golpeNome: 'Carimbar a data' }, titulo: 'Tem carta', oQueFaz: 'Traz carta para um herói. Use a habilidade dele, que volta na hora.' },
];

/** Conversas da manhã, uma por chefe que nunca tinha caído. Nunca trocar um id: eles vão no save. */
export const CENAS_DA_MANHA: CenaDef[] = [
  {
    id: 'manha-galo',
    andar: 1310,
    titulo: 'Atrasado',
    falas: [
      { quem: 'galo', texto: 'Que horas são?' },
      { quem: 'tome', texto: 'Nove e doze.' },
      { quem: 'galo', texto: 'Ainda? Faz muito tempo que eu pergunto isso.' },
      { quem: 'icaro', texto: 'Aqui em cima os relógios pararam. Lá embaixo já amanheceu um monte de vezes.' },
      { quem: 'galo', texto: 'E ninguém subiu para me avisar. Eu não canto sem ter certeza. Uma vez acordei a cidade às três e foi horrível.' },
    ],
  },
  {
    id: 'manha-chaleira',
    andar: 1320,
    titulo: 'Água no fogo',
    falas: [
      { quem: 'chaleira', texto: 'Sentem, sentem. Está quase.' },
      { quem: 'kira', texto: 'Quase há quanto tempo?' },
      { quem: 'chaleira', texto: 'Pus a água na noite da festa. Ninguém dança até tarde sem querer um café depois.' },
      { quem: 'ravi', texto: 'E não secou?' },
      { quem: 'chaleira', texto: 'Eu completo. Só passo o café quando clarear. Café de noite tira o sono.' },
    ],
  },
  {
    id: 'manha-vizinha',
    andar: 1330,
    titulo: 'Só mais um pouquinho',
    falas: [
      { quem: 'vizinha', texto: 'Falem baixo. Os filhos de todo mundo estão dormindo neste corredor.' },
      { quem: 'bruna', texto: 'Desde a festa?' },
      { quem: 'vizinha', texto: 'Os pais disseram "a gente já volta". Eu fiquei de olho.' },
      { quem: 'silencio', texto: 'Eu passei por aqui naquela noite.' },
      { quem: 'vizinha', texto: 'Eu lembro. O senhor tirou os sapatos.' },
    ],
  },
  {
    id: 'manha-carteiro',
    andar: 1340,
    titulo: 'Cartas de amanhã',
    falas: [
      { quem: 'carteiro', texto: 'Correspondência. Assinem aqui, por favor.' },
      { quem: 'lucia', texto: 'Esta carta tem a data de amanhã.' },
      { quem: 'carteiro', texto: 'Todas têm. Não posso entregar antes do dia. É o regulamento.' },
      { quem: 'tome', texto: 'E quando vira o dia?' },
      { quem: 'carteiro', texto: 'Quando o galo cantar. Já falei com ele. É muito inseguro.' },
    ],
  },
  {
    id: 'manha-orquestra',
    andar: 1370,
    titulo: 'Até o dia nascer',
    falas: [
      { quem: 'regente', texto: 'Escutem. A orquestra do Conde ainda está tocando, lá nos Salões.' },
      { quem: 'ravi', texto: 'Ele mandou não parar até o dia nascer.' },
      { quem: 'regente', texto: 'Eu ouvia de longe e achava que era teimosia.' },
      { quem: 'ravi', texto: 'E não é?' },
      { quem: 'regente', texto: 'É educação. Eles também querem ir para casa.' },
    ],
  },
  {
    id: 'manha-minuto',
    andar: 1410,
    titulo: 'Nove e treze',
    falas: [
      { quem: 'carteiro', texto: 'Com licença. O relógio da escada andou.' },
      { quem: 'icaro', texto: 'Andou quanto?' },
      { quem: 'carteiro', texto: 'Um minuto. São nove e treze.' },
      { quem: 'bruna', texto: 'Um minuto não é muita coisa.' },
      { quem: 'silencio', texto: 'Era o meu. Acho que estão me devolvendo.' },
    ],
  },
  {
    id: 'manha-medo',
    andar: 1460,
    titulo: 'Antes de clarear',
    falas: [
      { quem: 'regente', texto: 'Não sei se eu quero que amanheça.' },
      { quem: 'lucia', texto: 'Por quê?' },
      { quem: 'regente', texto: 'Esta noite eu conheço inteira. Sei cada degrau. Depois dela eu nunca fui.' },
      { quem: 'chaleira', texto: 'Depois dela tem café. O resto a gente resolve sentado.' },
    ],
  },
  {
    id: 'manha-canto',
    andar: 1520,
    titulo: 'E se eu errar?',
    falas: [
      { quem: 'galo', texto: 'Está clareando. É agora, não é? E se eu errar a nota?' },
      { quem: 'lucia', texto: 'Eu perdi uma nota nesta torre. Errada também servia.' },
      { quem: 'galo', texto: 'Vocês repetem comigo? Para eu não ficar sozinho lá no alto.' },
      { quem: 'tome', texto: 'É só o que a gente fez até agora.' },
      { quem: 'galo', texto: 'Então lá vai. Tapem os ouvidos das crianças.' },
    ],
  },
  {
    id: 'manha-janelas',
    andar: 1580,
    titulo: 'Bom dia',
    falas: [
      { quem: 'vizinha', texto: 'Abriram as janelas todas de uma vez. Nunca vi tanta gente de pijama.' },
      { quem: 'kira', texto: 'O Conde dispensou a orquestra. O violinista dormiu em cima do violino.' },
      { quem: 'carteiro', texto: 'Entreguei tudo. Quase todas dizem a mesma coisa: "chegou bem em casa?"' },
      { quem: 'silencio', texto: 'Eu não sabia que existia silêncio de manhã. É diferente. Tem cheiro de pão.' },
    ],
  },
  {
    id: 'manha-hoje',
    andar: 1660,
    titulo: 'O que a gente faz hoje',
    falas: [
      { quem: 'regente', texto: 'Queimei a língua. É assim mesmo?' },
      { quem: 'chaleira', texto: 'É. A gente reclama e toma outro.' },
      { quem: 'regente', texto: 'E agora, o que se faz?' },
      { quem: 'bruna', texto: 'Hoje? O que quiser. É igual a ontem, só que ninguém sabe como acaba.' },
      { quem: 'galo', texto: 'Amanhã eu canto de novo. Acho que peguei o jeito.' },
    ],
  },
];
