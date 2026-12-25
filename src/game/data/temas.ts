import { FEITICO_S } from '../config';
import type { GolpeId } from '../types';
import { VIZINHANCA } from './manha';

export interface ChefeDef {
  arte: string;
  nome: string;
  golpe: GolpeId;
  golpeNome: string;
  golpes?: { golpe: GolpeId; golpeNome: string; quieto?: boolean }[]; // se houver, usa um de cada vez. `quieto`: só falha se ninguém fizer barulho
}

/** Regra própria da região (a lógica está em regras.ts). */
export type RegraId = 'sumir' | 'copiar' | 'calor' | 'melodia' | 'tempo' | 'mare' | 'sono';

export interface RegraDef {
  id: RegraId | 'pares';
  nome: string;
  texto: string;
}

export interface Tema {
  ate: number; // último andar da faixa
  nome: string;
  regra?: RegraDef;
  arte: string[]; // figuras dos monstros, na ordem de `nomes` (repete se houver menos)
  nomes: string[];
  chefes: ChefeDef[];
}

export const TEMAS: Tema[] = [
  {
    ate: 10,
    nome: 'Porão Úmido',
    arte: ['monstro-rato', 'monstro-aranha', 'monstro-morcego', 'monstro-lesma', 'monstro-barata'],
    nomes: ['Rato de Despensa', 'Aranha Bordadeira', 'Morcego Rouco', 'Lesma sem Pressa', 'Barata de Casaca'],
    chefes: [{ arte: 'monstro-sapo', nome: 'Rei Sapo', golpe: 'engolir', golpeNome: 'Engolir o tempo' }],
  },
  {
    ate: 25,
    nome: 'Salões Esquecidos',
    regra: { id: 'sumir', nome: 'Somem e voltam', texto: 'O inimigo some por um instante. Espere: na volta ele recebe o dobro de dano.' },
    arte: ['monstro-esqueleto', 'monstro-fantasma', 'monstro-servo', 'monstro-ossada', 'monstro-tecela'],
    nomes: ['Porteiro de Ossos', 'Fantasma sem Par', 'Garçom Esquecido', 'Ossos de Valsa', 'Tecelã de Véus'],
    chefes: [
      { arte: 'chefe-conde', nome: 'Conde Esquecido', golpe: 'escudo', golpeNome: 'Manto do baile' },
      { arte: 'chefe-ossos', nome: 'Senhor dos Ossos', golpe: 'cura', golpeNome: 'Remontar os ossos' },
    ],
  },
  {
    ate: 50,
    nome: 'Biblioteca Viva',
    regra: { id: 'copiar', nome: 'Copiam você', texto: 'O inimigo copia a última habilidade usada. Acerte o anel ou use outra para impedir.' },
    arte: ['monstro-livro', 'monstro-coruja', 'monstro-traca', 'monstro-pena', 'monstro-pergaminho'],
    nomes: ['Livro Mordedor', 'Coruja da Multa', 'Traça de Rodapé', 'Pena Teimosa', 'Pergaminho Fofoqueiro'],
    chefes: [
      { arte: 'chefe-arquivista', nome: 'Arquivista Exausto', golpe: 'silencio', golpeNome: 'Pedir silêncio' },
      { arte: 'chefe-dragao', nome: 'Dragão de Papel', golpe: 'escudo', golpeNome: 'Dobrar as asas' },
    ],
  },
  {
    ate: 100,
    nome: 'Forja Rubra',
    regra: { id: 'calor', nome: 'O calor sobe', texto: 'Quanto mais a luta demora, menos dano o grupo faz. Acertar o anel e usar habilidades esfria.' },
    arte: ['monstro-brasa', 'monstro-salamandra', 'monstro-ferreiro', 'monstro-golem', 'monstro-pedra'],
    nomes: ['Brasa Acordada', 'Salamandra de Fole', 'Ferreiro sem Folga', 'Golem de Escória', 'Pedra que Chia'],
    chefes: [
      { arte: 'chefe-mestre', nome: 'Mestre da Forja', golpe: 'cura', golpeNome: 'Temperar o aço' },
      { arte: 'chefe-wyrm', nome: 'Serpente do Fole', golpe: 'engolir', golpeNome: 'Queimar o relógio' },
    ],
  },
  {
    ate: 150,
    nome: 'Céu Partido',
    regra: { id: 'melodia', nome: 'Sinos soltos', texto: 'Toque os três sinos na ordem mostrada. A melodia completa vira um golpe forte.' },
    arte: ['monstro-faisca', 'monstro-vortice', 'monstro-grifo', 'monstro-olho', 'monstro-tempestade'],
    nomes: ['Faísca sem Fio', 'Redemoinho Tonto', 'Grifo de Cata-vento', 'Olho de Fechadura', 'Trovão Mudo'],
    chefes: [
      { arte: 'chefe-anjo', nome: 'Anjo de Para-raios', golpe: 'silencio', golpeNome: 'Calar o coro' },
      { arte: 'chefe-vazio', nome: 'Eco sem Dono', golpe: 'engolir', golpeNome: 'Apagar o instante' },
    ],
  },
  {
    ate: 200,
    nome: 'Relojoaria Parada',
    regra: { id: 'tempo', nome: 'O tempo tropeça', texto: 'O anel corre e se arrasta. Quando corre, o grupo bate 50% mais. Quando se arrasta, o relógio do chefe anda pela metade.' },
    arte: ['monstro-cuco', 'monstro-soldado', 'monstro-pendulo', 'monstro-engrenagem', 'monstro-ampulheta'],
    nomes: ['Cuco Atrasado', 'Soldado de Corda', 'Pêndulo Torto', 'Roda Dentada', 'Ampulheta Rachada'],
    chefes: [
      { arte: 'chefe-relojoeiro', nome: 'Relojoeiro Parado', golpe: 'engolir', golpeNome: 'Adiantar os ponteiros' },
      { arte: 'chefe-carrilhao', nome: 'Carrilhão Cego', golpe: 'silencio', golpeNome: 'Bater a hora errada' },
    ],
  },
  {
    ate: 300,
    nome: 'Mar de Dentro',
    regra: { id: 'mare', nome: 'A maré escolhe', texto: 'Na maré cheia, Ravi, Lúcia e Ícaro batem em dobro. Na vazante é a vez de Bruna, Tomé e Kira. As habilidades deles também crescem.' },
    arte: ['monstro-agua', 'monstro-caranguejo', 'monstro-lanterna', 'monstro-concha', 'monstro-arraia'],
    nomes: ['Água-viva Surda', 'Caranguejo de Âncora', 'Peixe-lanterna', 'Concha que Escuta', 'Arraia de Vidro'],
    chefes: [
      { arte: 'chefe-farol', nome: 'Faroleiro Afogado', golpe: 'escudo', golpeNome: 'Fechar a neblina' },
      { arte: 'chefe-baleia', nome: 'Baleia sem Canto', golpe: 'cura', golpeNome: 'Engolir a maré' },
    ],
  },
  {
    ate: 1300,
    nome: 'O Avesso',
    regra: { id: 'pares', nome: 'Tudo em dobro', texto: 'Aqui valem duas regras de uma vez, e o par muda a cada dez andares.' },
    arte: ['monstro-mascara', 'monstro-sombra', 'monstro-novelo', 'monstro-espelho', 'monstro-mudo'],
    nomes: ['Cara de Costura', 'Sombra sem Dono', 'Novelo Aflito', 'Espelho Torto', 'Eco Mudo'],
    chefes: [
      { arte: 'chefe-costureira', nome: 'Costureira do Avesso', golpe: 'escudo', golpeNome: 'Dobrar o pano' },
      { arte: 'chefe-silencio', nome: 'O Silêncio', golpe: 'silencio', golpeNome: 'Não dizer nada' },
    ],
  },
  {
    ate: Infinity,
    nome: 'O Dia Seguinte',
    regra: { id: 'sono', nome: 'Dormem em pé', texto: 'Enquanto o inimigo cochila, o grupo bate em dobro. Tocar fora do anel acorda ele por uns segundos.' },
    arte: ['monstro-despertador', 'monstro-gato', 'monstro-vassoura', 'monstro-pantufa', 'monstro-travesseiro'],
    nomes: ['Despertador sem Dó', 'Gato de Telhado', 'Vassoura Cantora', 'Pantufa Fugida', 'Travesseiro Brigão'],
    chefes: VIZINHANCA.map((v) => v.chefe),
  },
];

/** O Avesso mostra o outro lado de cada região da torre, um lugar a cada tantos andares. */
export const ANDARES_POR_LUGAR = 50;

/** Os lugares do Avesso, na ordem. O primeiro é ele mesmo; os outros são o avesso de uma região. */
export const LUGARES_DO_AVESSO: { regiao: number | null; nome: string }[] = [
  { regiao: null, nome: 'O Avesso' },
  { regiao: 0, nome: 'O Avesso do Porão' },
  { regiao: 1, nome: 'O Avesso dos Salões' },
  { regiao: 2, nome: 'O Avesso da Biblioteca' },
  { regiao: 3, nome: 'O Avesso da Forja' },
  { regiao: 4, nome: 'O Avesso do Céu' },
  { regiao: 5, nome: 'O Avesso da Relojoaria' },
  { regiao: 6, nome: 'O Avesso do Mar' },
];

/** Os pares de regras do Avesso, um a cada dez andares. */
export const PARES_DO_AVESSO: [RegraId, RegraId][] = [
  ['sumir', 'calor'],
  ['mare', 'melodia'],
  ['copiar', 'tempo'],
  ['calor', 'mare'],
  ['tempo', 'melodia'],
  ['copiar', 'sumir'],
];

/** Uma linha por regra, para quem está no Avesso. */
export const REGRA_CURTA: Record<RegraId, string> = {
  sumir: 'Somem e voltam',
  copiar: 'Copiam você',
  calor: 'O calor sobe',
  melodia: 'Sinos soltos',
  tempo: 'O tempo tropeça',
  mare: 'A maré escolhe',
  sono: 'Dormem em pé',
};

/** Chefe do andar 150 e de cada 50 depois dele. Conhece os golpes de todos os outros. */
export const REGENTE: ChefeDef = {
  arte: 'chefe-regente',
  nome: 'A Regente',
  golpe: 'silencio',
  golpeNome: 'Pausa geral',
  golpes: [
    { golpe: 'silencio', golpeNome: 'Pausa geral' },
    { golpe: 'escudo', golpeNome: 'Véu da primeira subida' },
    { golpe: 'engolir', golpeNome: 'Acelerar o final' },
    { golpe: 'cura', golpeNome: 'Do começo, por favor' },
  ],
};

/** O segundo golpe que os chefes aprendem na Ala dos rivais. */
export const GOLPES_DE_RIVAL: { golpe: GolpeId; golpeNome: string }[] = [
  { golpe: 'escudo', golpeNome: 'Fechar a guarda' },
  { golpe: 'engolir', golpeNome: 'Puxar o relógio' },
  { golpe: 'silencio', golpeNome: 'Gritar mais alto' },
  { golpe: 'cura', golpeNome: 'Beber do troféu' },
];

export const EFEITO_GOLPE: Record<GolpeId, string> = {
  engolir: 'Tira 3 s do seu relógio',
  escudo: 'Corta seu dano pela metade por 4 s',
  cura: 'Recupera parte da vida dele',
  silencio: 'Atrasa todas as habilidades em 8 s',
  marcha: `O relógio corre em dobro por ${FEITICO_S.marcha} s`,
  cortar: 'Acaba com a sequência e com as habilidades ativas',
  vidro: `Por ${FEITICO_S.vidro} s, só o anel e as habilidades ferem`,
  acorde: `Recupera vida sem parar por ${FEITICO_S.acorde} s`,
  noite: `O grupo bate mais fraco e o anel some por ${FEITICO_S.noite} s`,
  furto: 'Leva uma parte do seu ouro',
};

/** Os mesmos golpes, quando quem está na frente é uma plateia. */
export const EFEITO_NO_CONCERTO: Partial<Record<GolpeId, string>> = {
  escudo: 'O aplauso cresce pela metade por 4 s',
  cura: 'Uma parte do aplauso se perde',
  engolir: 'O concerto perde 3 s',
};
