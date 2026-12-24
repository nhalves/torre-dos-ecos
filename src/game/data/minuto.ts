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

/** Depois que os seis instrumentos voltam: por que escrever música nova, e o que cada plateia deixou. */
export const CENAS_DOS_CONCERTOS: CenaDef[] = [
  {
    id: 'concertos',
    andar: 610,
    titulo: 'Uma que eu não conheça',
    falas: [
      { quem: 'regente', texto: 'Posso pedir uma coisa? Passei anos ouvindo as mesmas músicas.' },
      { quem: 'kira', texto: 'Eram as nossas.' },
      { quem: 'regente', texto: 'Eram lindas. Mas eu queria uma que eu não soubesse como acaba.' },
      { quem: 'lucia', texto: 'A gente nunca escreveu nada junto.' },
      { quem: 'silencio', texto: 'Eu escuto. Se ficar ruim, eu aviso. Se ficar bom, vocês vão perceber.' },
    ],
  },
  {
    id: 'madrugada',
    andar: 650,
    titulo: 'Dormiram no meio',
    falas: [
      { quem: 'bruna', texto: 'Metade da plateia dormiu antes do fim. Foi ruim assim?' },
      { quem: 'silencio', texto: 'Dormir no meio é o maior elogio que aquela rua sabe fazer.' },
      { quem: 'ravi', texto: 'Teve uma hora em que ninguém tocou nada. Achei que alguém tinha errado.' },
      { quem: 'silencio', texto: 'Ali era a minha parte. Ninguém nunca tinha me dado uma.' },
    ],
  },
  {
    id: 'criancas',
    andar: 700,
    titulo: 'Agora outra',
    falas: [
      { quem: 'icaro', texto: 'Repeti um toque e fui vaiado. Por um menino de seis anos.' },
      { quem: 'silencio', texto: 'Criança ainda não aprendeu a fingir que gostou. Aproveitem, depois passa.' },
      { quem: 'kira', texto: 'Uma delas me ensinou um jeito novo de abrir trinco.' },
      { quem: 'regente', texto: 'Ensinou a você?' },
      { quem: 'kira', texto: 'Eu também fiquei preocupada.' },
    ],
  },
  {
    id: 'sineiros',
    andar: 750,
    titulo: 'Do maior para o menor',
    falas: [
      { quem: 'tome', texto: 'Os sineiros subiram a pé até aqui. Carregando os sinos.' },
      { quem: 'regente', texto: 'Eram eles que puxavam a corda antes de vocês. Achei que não viesse mais ninguém.' },
      { quem: 'lucia', texto: 'Um deles chorou no fim. Disse que era do frio.' },
      { quem: 'silencio', texto: 'Não estava frio.' },
      { quem: 'regente', texto: 'Escrevam outra, então. Ainda tem gente acordada na rua de baixo.' },
    ],
  },
  {
    id: 'companhia',
    andar: 800,
    titulo: 'Quarenta presentes',
    falas: [
      { quem: 'bruna', texto: 'Vieram os quarenta. Subiram oitocentos andares marchando fora do passo.' },
      { quem: 'icaro', texto: 'Fora do passo? E você deixou?' },
      { quem: 'bruna', texto: 'Fui eu que ensinei. A gente marchava junto e nunca se ouvia. Agora cada um espera o outro bater.' },
      { quem: 'silencio', texto: 'O espaço entre dois tambores também marcha. Só não faz barulho.' },
    ],
  },
  {
    id: 'vizinhos',
    andar: 850,
    titulo: 'Reclamação por escrito',
    falas: [
      { quem: 'tome', texto: 'Entregaram uma carta. Três páginas contra o órgão, uma contra a trombeta.' },
      { quem: 'icaro', texto: 'Só uma? Eu toco há anos em cima da casa deles.' },
      { quem: 'lucia', texto: 'Ficaram até o fim. A da vassoura marcou o compasso no teto e não percebeu.' },
      { quem: 'silencio', texto: 'Também recebi uma carta. Pedem que eu apareça mais vezes. Vou emoldurar.' },
    ],
  },
  {
    id: 'cidade',
    andar: 900,
    titulo: 'Uma que ninguém conhecia',
    falas: [
      { quem: 'regente', texto: 'Desci hoje cedo para comprar pão. O padeiro estava assobiando a música de vocês. Errado.' },
      { quem: 'ravi', texto: 'Errado como?' },
      { quem: 'regente', texto: 'Do jeito dele. Pôs um pedaço no meio que vocês não escreveram.' },
      { quem: 'kira', texto: 'E ninguém vai cobrar por isso?' },
      { quem: 'silencio', texto: 'É assim que se sabe que uma música ficou pronta. Ela não precisa mais de vocês.' },
      { quem: 'regente', texto: 'Era essa que eu queria ouvir. Eu não sabia como acabava. Ainda não sei.' },
    ],
  },
];

/** O final da turnê: a praça toca a sua música inteira. Uma linha por compasso. */
export const LINHAS_DA_PRACA: string[] = [
  'Alguém na praça começou a tocar. Era a sua.',
  'Foram chegando pela rua de baixo, ainda de pijama.',
  'A companhia achou o passo. Cada um o seu.',
  'As crianças pediram outra, e pararam para ouvir esta.',
  'Os vizinhos trouxeram a vassoura, por costume.',
  'Os sineiros descruzaram os braços.',
  'O Silêncio ficou na primeira fila. Guardaram o lugar dele.',
  'E a Regente, pela primeira vez, só escutou.',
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
