// Segundo ato: a cidade recuperou o som e esqueceu como se faz silêncio.
import type { HeroiId } from '../types';
import type { CenaDef } from './regente';

/** Conversas no Avesso, em ordem, só depois do final da Regente. Nunca trocar um id: eles vão no save. */
export const CENAS_DO_AVESSO: CenaDef[] = [
  {
    id: 'insonia',
    andar: 310,
    titulo: 'Ninguém dorme',
    falas: [
      { quem: 'regente', texto: 'A cidade recuperou o som há nove noites. Faz nove noites que ninguém dorme.' },
      { quem: 'tome', texto: 'Ontem teve serenata às quatro da manhã. Era resposta a outra serenata.' },
      { quem: 'regente', texto: 'Eles têm medo de parar e ficar mudos de novo. Esqueceram que silêncio e castigo são coisas diferentes.' },
      { quem: 'kira', texto: 'E quem explica a diferença?' },
      { quem: 'regente', texto: 'Ele mora aqui em cima. Falem baixo.' },
    ],
  },
  {
    id: 'cartao',
    andar: 330,
    titulo: 'O primeiro cartão',
    falas: [
      { quem: 'silencio', texto: 'Com licença. Já acabou?' },
      { quem: 'bruna', texto: 'Acabou o quê?' },
      { quem: 'silencio', texto: 'O minuto. Pediram um, na noite da festa. Estou parado até hoje, para não atrapalhar.' },
      { quem: 'ravi', texto: 'A cidade ficou muda por anos por causa de um minuto.' },
      { quem: 'silencio', texto: 'Ninguém avisou que tinha acabado. Achei falta de educação perguntar.' },
    ],
  },
  {
    id: 'pedido',
    andar: 370,
    titulo: 'A letra do pedido',
    falas: [
      { quem: 'icaro', texto: 'Então alguém chamou você. Quem foi?' },
      { quem: 'silencio', texto: 'Não olhei o rosto. Seria indiscreto. Ela estava chorando.' },
      { quem: 'lucia', texto: 'Ela?' },
      { quem: 'silencio', texto: 'Tinha uma voz que parecia seis.' },
    ],
  },
  {
    id: 'confissao',
    andar: 410,
    titulo: 'Quem pediu',
    falas: [
      { quem: 'regente', texto: 'Fui eu.' },
      { quem: 'regente', texto: 'Fazia anos que eu morava dentro de uma badalada que não terminava. Na festa o Sino tocou de novo. Pedi um minuto de silêncio. Um só.' },
      { quem: 'regente', texto: 'Ele veio na hora, e eu dormi. Quando acordei a cidade estava muda, e tive vergonha de contar.' },
      { quem: 'bruna', texto: 'Você podia ter dito antes.' },
      { quem: 'regente', texto: 'Eu disse tudo, menos isso. Sempre sobra uma coisa.' },
    ],
  },
  {
    id: 'divida',
    andar: 460,
    titulo: 'O minuto que faltou',
    falas: [
      { quem: 'silencio', texto: 'Então posso ir embora?' },
      { quem: 'regente', texto: 'Ainda não. Eu dormi. Ninguém guardou o minuto com você.' },
      { quem: 'silencio', texto: 'Não precisa. Estou acostumado.' },
      { quem: 'tome', texto: 'Não se pede um minuto a alguém para deixar a pessoa sozinha nele.' },
    ],
  },
  {
    id: 'combinado',
    andar: 480,
    titulo: 'O combinado',
    falas: [
      { quem: 'regente', texto: 'Um minuto inteiro. Nós sete, os seis do outro lado e ele. Ninguém toca, ninguém fala.' },
      { quem: 'kira', texto: 'Ninguém fala. O Ícaro foi avisado?' },
      { quem: 'icaro', texto: 'Eu ouvi isso.' },
      { quem: 'silencio', texto: 'Vou precisar de um lugar para sentar.' },
      { quem: 'regente', texto: 'Quando vocês quiserem. Ele já esperou tanto que sabe esperar mais um pouco.' },
    ],
  },
];

/** O que aparece enquanto o minuto passa, no segundo em que entra. */
export const LINHAS_DO_MINUTO: { em: number; texto: string }[] = [
  { em: 0, texto: 'Não toque em nada por um minuto.' },
  { em: 7, texto: 'No começo parece que falta alguma coisa.' },
  { em: 17, texto: 'Depois dá para ouvir o pano da torre balançando.' },
  { em: 28, texto: 'E a respiração de catorze pessoas, cada uma no seu tempo.' },
  { em: 40, texto: 'O Silêncio fechou os olhos. É a primeira vez que alguém espera com ele.' },
  { em: 51, texto: 'Lá embaixo, na praça, uma janela se apagou. Depois outra.' },
];

/** O que sai se alguém fizer barulho no meio. */
export const PSIU = ['Psiu.', 'Foi sem querer, ele sabe.', 'Quase. Pode continuar.', 'Ele fingiu que não ouviu.'];

export const DEPOIS_DO_MINUTO: { heroi: HeroiId; texto: string }[] = [
  { heroi: 'bruna', texto: 'Contou aos quarenta que teve medo. Trinta e oito disseram que também.' },
  { heroi: 'ravi', texto: 'Virou a esquina assobiando. O irmão já estava mais alto que ele.' },
  { heroi: 'lucia', texto: 'Escreveu uma canção com uma pausa no meio. É a parte que mais pedem.' },
  { heroi: 'tome', texto: 'Terminou a oração com uma pergunta. Ficou todo mundo até mais tarde.' },
  { heroi: 'icaro', texto: 'Baixou o braço. Dormiu de armadura, sentado na escada.' },
  { heroi: 'kira', texto: 'Dormiu com a porta aberta. Não levaram nada.' },
];
