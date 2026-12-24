// As cidades da estrada: o que cada uma faz com a música, as cinco ruas de cada noite e o costume que o grupo traz para casa.
import { CONTRAMAO_COMECO, CONTRAMAO_FIM, FALATORIO_PAUSA, OUTRA_COMPASSOS, OUTRA_CONTRASTE, OUTRA_IGUAL, PAUSA_DOBRA, PAUSA_MARCHA, PAUTA_COMPASSOS, PREMIO_CONTRAMAO_ANDARES, PREMIO_FALATORIO_MONSTROS, PREMIO_OUTRA_MARGEM, PREMIO_TRES_PASSOS, TRES_FORTE, TRES_FRACO, VIDRACA_GRAVES, VIRA_REPETIDA } from '../config';
import type { Casa, CidadeId, HeroiId } from '../types';
import { FRASE_POR_ID } from './frases';

export interface Rua {
  nome: string;
  /** De quem são as frases que esta rua mais aplaude. Na praça, de ninguém. */
  gosta: HeroiId | null;
  /** Outra Margem: os quatro compassos com que a rua responde. */
  resposta?: Casa[];
  /** Só quando a rua muda a música: a força média de uma muito boa para ela. */
  medida?: number;
}

export interface CidadeDef {
  id: CidadeId;
  nome: string;
  /** Uma linha, para o mapa. */
  jeito: string;
  /** A regra, em palavras de quem joga. */
  regra: string;
  dica: string;
  /** O que a pausa faz aqui, quando não é o de sempre. */
  pausa?: string;
  /** A carta que chega quando a parada abre. */
  carta: string;
  ruas: Rua[];
  /** Força média por compasso de uma música muito boa para esta cidade, sem ajuda de ninguém. */
  medida: number;
  /** Páginas de oito compassos que se revezam a cada volta. */
  paginas: number;
  /** Compassos que a pessoa escreve em cada página; os outros são da cidade. */
  escreve: number;
  /** Lê cada página do fim para o começo. */
  aoContrario: boolean;
  /** Vezes a força da frase do compasso `i` da página já lida. `outra` é a página da volta seguinte. */
  ouvir: (p: readonly Casa[], i: number, depoisDePausa: boolean, outra: readonly Casa[]) => number;
  costume: { nome: string; texto: string };
}

const GRAVES: readonly HeroiId[] = ['tome', 'bruna', 'icaro'];
export const ehGrave = (h: HeroiId): boolean => GRAVES.includes(h);
const NORMAL = { paginas: 1, escreve: PAUTA_COMPASSOS, aoContrario: false };

export const CIDADES: CidadeDef[] = [
  {
    id: 'falatorio',
    nome: 'Falatório',
    jeito: 'Ninguém fica quieto.',
    regra: 'A pausa não dobra nada. A frase que vem depois dela perde metade da força, porque alguém já está falando por cima.',
    dica: 'Toque sem parar. Vale mais encher os oito compassos.',
    pausa: 'Aqui ninguém espera: a frase que vem depois perde metade da força.',
    carta: 'Aprendemos a música de vocês e brigamos por causa dela. Metade da cidade diz que termina para cima. A outra metade não esperou a primeira acabar de falar. Venham mostrar o fim.',
    ruas: [
      { nome: 'Rua dos Palpites', gosta: 'ravi' },
      { nome: 'Beco do Não Foi Assim', gosta: 'bruna' },
      { nome: 'Feira das Seis Vozes', gosta: 'icaro' },
      { nome: 'Escadaria do Cochicho', gosta: 'lucia' },
      { nome: 'Praça da Última Palavra', gosta: null },
    ],
    medida: 16,
    ...NORMAL,
    ouvir: (p, i, depoisDePausa) => (depoisDePausa ? FALATORIO_PAUSA / (p[i] === 'marcha' ? PAUSA_MARCHA : PAUSA_DOBRA) : 1),
    costume: { nome: 'Emendar a conversa', texto: `Na torre, cada andar passa a ter ${PREMIO_FALATORIO_MONSTROS} monstros em vez de 10.` },
  },
  {
    id: 'vidraca',
    nome: 'Vidraça',
    jeito: 'Tudo é de vidro.',
    regra: `As frases de Tomé, Bruna e Ícaro soam com ${VIDRACA_GRAVES * 100}% da força. Eles tocam baixinho, para não trincar nada.`,
    dica: 'Leve quem toca agudo: Ravi, Kira e Lúcia.',
    carta: 'A música chegou pela janela e a janela aguentou. Ficamos comovidos. Pedimos que o tambor venha embrulhado em pano e que o moço do trompete avise antes de respirar fundo.',
    ruas: [
      { nome: 'Rua das Cristaleiras', gosta: 'lucia' },
      { nome: 'Travessa do Lustre', gosta: 'kira' },
      { nome: 'Ponte Transparente', gosta: 'ravi' },
      { nome: 'Ladeira do Cuidado', gosta: 'tome' },
      { nome: 'Praça do Vitral', gosta: null },
    ],
    medida: 15.5,
    ...NORMAL,
    ouvir: (p, i) => (p[i] !== '' && ehGrave(FRASE_POR_ID[p[i]].heroi) ? VIDRACA_GRAVES : 1),
    costume: { nome: 'Ouvido de vidro', texto: 'Na torre, interromper um golpe de chefe faz a música pular para o compasso mais forte da pauta.' },
  },
  {
    id: 'contramao',
    nome: 'Contramão',
    jeito: 'Tudo anda ao contrário.',
    regra: `A cidade lê a pauta do fim para o começo. A primeira metade da volta soa com ${CONTRAMAO_COMECO * 100}% da força, e a segunda, com ${CONTRAMAO_FIM * 100}%.`,
    dica: 'O que você escrever nos quatro primeiros compassos é o que eles vão ouvir no fim, e mais alto.',
    carta: 'Adeus. Foi um prazer receber vocês. A noite foi linda e choramos no começo, que era a despedida. Agora só falta vocês chegarem. Com carinho, Prezados músicos.',
    ruas: [
      { nome: 'Rua da Saída', gosta: 'kira' },
      { nome: 'Ladeira que Desce Subindo', gosta: 'tome' },
      { nome: 'Largo do Depois', gosta: 'bruna' },
      { nome: 'Beco do Ontem', gosta: 'ravi' },
      { nome: 'Praça do Começo', gosta: null },
    ],
    medida: 22.5,
    ...NORMAL,
    aoContrario: true,
    ouvir: (p, i) => (i < p.length / 2 ? CONTRAMAO_COMECO : CONTRAMAO_FIM),
    costume: { nome: 'Chegar pela saída', texto: `Na torre, a entrada direta começa ${PREMIO_CONTRAMAO_ANDARES} andares mais perto do recorde.` },
  },
  {
    id: 'trespassos',
    nome: 'Três Passos',
    jeito: 'Todo mundo dança.',
    regra: `A cidade dança de três em três. O primeiro passo soa com o dobro da força, e os outros dois, com ${TRES_FRACO * 100}%.`,
    dica: 'Ponha as melhores frases no 1º, no 4º e no 7º compasso. O resto existe para ajudar essas três.',
    carta: 'Um, dois, três, prezados músicos, um, dois, três, venham logo. A última orquestra só sabia tocar de quatro em quatro. Temos onze tornozelos torcidos e nenhuma mágoa.',
    ruas: [
      { nome: 'Rua do Pé Trocado', gosta: 'icaro' },
      { nome: 'Calçada da Meia-Volta', gosta: 'kira' },
      { nome: 'Rua do Sapato Só', gosta: 'tome' },
      { nome: 'Travessa Sem Par', gosta: 'lucia' },
      { nome: 'Praça do Terceiro Passo', gosta: null },
    ],
    medida: 25.5,
    ...NORMAL,
    ouvir: (_, i) => (i % 3 === 0 ? TRES_FORTE : TRES_FRACO),
    costume: { nome: 'Passo no lugar', texto: `Na torre, o 1º, o 4º e o 7º compasso da sua pauta soam ${PREMIO_TRES_PASSOS * 100}% mais fortes.` },
  },
  {
    id: 'virafolha',
    nome: 'Vira-Folha',
    jeito: 'Ninguém ouve duas vezes.',
    regra: `Aqui você escreve duas páginas, e a cidade vira a folha a cada volta. A frase que aparece nas duas soa com ${VIRA_REPETIDA * 100}% da força.`,
    dica: 'Divida as frases do trio entre a frente e o verso.',
    carta: 'Recebemos a música de vocês, gostamos muito e já arquivamos. Quando vierem, tragam outra. E, para depois dessa, tragam outra. Não é nada pessoal, é a prateleira.',
    ruas: [
      { nome: 'Rua da Primeira Página', gosta: 'bruna' },
      { nome: 'Beco da Orelha Dobrada', gosta: 'ravi' },
      { nome: 'Ladeira do Rodapé', gosta: 'lucia' },
      { nome: 'Rua da Página Arrancada', gosta: 'icaro' },
      { nome: 'Praça do Verso', gosta: null },
    ],
    medida: 16,
    ...NORMAL,
    paginas: 2,
    ouvir: (p, i, _, outra) => (outra.includes(p[i]) ? VIRA_REPETIDA : 1),
    costume: { nome: 'Virar a página', texto: 'Na torre, se a sua pauta não agrada o concerto e outra das três guardadas agrada, o grupo troca sozinho.' },
  },
  {
    id: 'outramargem',
    nome: 'Outra Margem',
    jeito: 'Nunca ouviu falar de vocês.',
    regra: `Você escreve quatro compassos, e a cidade responde com quatro dela. Cada frase sua ouve a resposta que vem quatro compassos depois: grave com agudo soa ${OUTRA_CONTRASTE * 100}% da força, e grave com grave ou agudo com agudo, ${OUTRA_IGUAL * 100}%.`,
    dica: 'A resposta muda em cada rua. Escute primeiro e escreva depois.',
    carta: 'Não conhecemos ninguém com esse nome. Vimos luz do outro lado do rio e ouvimos alguma coisa. Se eram vocês, podem repetir? Se não eram, desculpem.',
    ruas: [
      { nome: 'Cais da Primeira Luz', gosta: 'ravi', resposta: ['roda', 'degrau', 'trinco', ''], medida: 19.3 },
      { nome: 'Rua das Redes', gosta: 'bruna', resposta: ['', 'assobio', 'marcha', 'retreta'], medida: 17.8 },
      { nome: 'Rua de Quem Espera', gosta: 'kira', resposta: ['procissao', '', 'corrente', 'moda'], medida: 17.4 },
      { nome: 'Beco do Remo', gosta: 'tome', resposta: ['meianota', 'marcha', '', 'oracao'], medida: 16.6 },
      { nome: 'Praça da Resposta', gosta: null, resposta: ['nave', 'alvorada', 'vidrofino', ''], medida: 15.8 },
    ],
    medida: 17.4,
    ...NORMAL,
    escreve: OUTRA_COMPASSOS,
    ouvir: (p, i) => {
      const resposta = p[i + OUTRA_COMPASSOS] ?? '';
      if (i >= OUTRA_COMPASSOS || p[i] === '' || resposta === '') return 1;
      return ehGrave(FRASE_POR_ID[p[i]].heroi) === ehGrave(FRASE_POR_ID[resposta].heroi) ? OUTRA_IGUAL : OUTRA_CONTRASTE;
    },
    costume: { nome: 'Alguém responde', texto: `Na torre, as pausas da sua pauta deixam de ser vazias: alguém canta nelas, e o grupo causa +${PREMIO_OUTRA_MARGEM * 100}% de dano.` },
  },
];

export const CIDADE_POR_ID = Object.fromEntries(CIDADES.map((c) => [c.id, c])) as Record<CidadeId, CidadeDef>;

export const NOITES = [
  { nome: 'Chegada', texto: 'Poucas janelas abertas. Dá para conhecer a cidade.' },
  { nome: 'Casa cheia', texto: 'A cidade toda veio. Pede uma música escrita para ela.' },
  { nome: 'Última noite', texto: 'Ninguém quer que acabe. Só uma música quase perfeita segura a praça.' },
];
