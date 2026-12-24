// O pessoal do teatro: a peça ia começar quando a cidade ficou muda, e eles continuam esperando a hora de entrar.
import type { PerguntaId } from '../types';
import type { CenaDef } from './regente';
import { VIZINHANCA } from './manha';
import type { ChefeDef } from './temas';

export interface FiguraDoTeatro {
  pergunta: PerguntaId;
  chefe: ChefeDef;
  /** Como a pergunta aparece na luta. */
  titulo: string;
  oQueFaz: string;
}

/** Na ordem dos andares, uma por chefe. */
export const TEATRO: FiguraDoTeatro[] = [
  { pergunta: 'replica', chefe: { arte: 'chefe-teatro-replica', nome: 'Dona Réplica', golpe: 'cura', golpeNome: 'Repetir desde o começo' }, titulo: 'Responda no compasso', oQueFaz: 'Espera você acertar o anel algumas vezes. Errar o tempo desfaz um acerto.' },
  { pergunta: 'psiu', chefe: { arte: 'chefe-teatro-lanterninha', nome: 'O Lanterninha', golpe: 'escudo', golpeNome: 'Luz na cara' }, titulo: 'Não toque em nada', oQueFaz: 'Pede silêncio por uns segundos. Qualquer toque recomeça a contagem.' },
  { pergunta: 'deixa', chefe: { arte: 'chefe-teatro-ponto', nome: 'O Ponto', golpe: 'silencio', golpeNome: 'Soprar a fala errada' }, titulo: 'É a deixa', oQueFaz: 'Chama um herói. Use a habilidade dele, que volta na hora.' },
];

export const TEATRO_POR_PERGUNTA = Object.fromEntries([...TEATRO, ...VIZINHANCA.filter((v) => v.pergunta === 'canto')].map((t) => [t.pergunta, t])) as Record<PerguntaId, FiguraDoTeatro>;

/** Conversas entre os marcos, só ao vencer um chefe novo. Nunca trocar um id: eles vão no save. */
export const CENAS_DO_TEATRO: CenaDef[] = [
  {
    id: 'teatro-replica',
    andar: 510,
    titulo: 'A senhora da corneta',
    falas: [
      { quem: 'replica', texto: 'Boa noite! Boa noite. Alguém responde "boa noite", por favor? Estou parada nessa fala há anos.' },
      { quem: 'tome', texto: 'Boa noite.' },
      { quem: 'replica', texto: 'Ah, que beleza. Tinha uma peça depois da música, naquela festa. Eu entrava primeiro.' },
      { quem: 'ravi', texto: 'E a cidade ficou muda antes de alguém responder.' },
      { quem: 'replica', texto: 'O autor escreveu a réplica dele. Eu decorei. Só faltou ele dizer.' },
    ],
  },
  {
    id: 'teatro-lanterninha',
    andar: 520,
    titulo: 'Fila errada',
    falas: [
      { quem: 'lanterninha', texto: 'Ingressos.' },
      { quem: 'kira', texto: 'A gente não comprou ingresso.' },
      { quem: 'lanterninha', texto: 'Então falem baixo e sentem no fundo. A peça vai começar.' },
      { quem: 'icaro', texto: 'Vai começar quando?' },
      { quem: 'lanterninha', texto: 'Quando pararem de perguntar.' },
    ],
  },
  {
    id: 'teatro-ponto',
    andar: 530,
    titulo: 'Quem sopra as falas',
    falas: [
      { quem: 'ponto', texto: '"Quem está aí?" Essa é a sua, moça de azul. "Quem está aí?"' },
      { quem: 'lucia', texto: 'Quem está aí?' },
      { quem: 'ponto', texto: 'Ninguém. Eu sou o ponto. Fico no buraco do palco e sopro a fala de quem esquece.' },
      { quem: 'lucia', texto: 'E quem sopra a sua?' },
      { quem: 'ponto', texto: 'Isso não está no texto. Deixa eu procurar.' },
    ],
  },
  {
    id: 'teatro-papel',
    andar: 570,
    titulo: 'Falta gente',
    falas: [
      { quem: 'replica', texto: 'O elenco era de nove. Sobramos três. Os outros cansaram de esperar e viraram cenário.' },
      { quem: 'bruna', texto: 'Seis papéis vagos.' },
      { quem: 'replica', texto: 'Reparei nisso quando vocês entraram. Não disse nada para não parecer oferecida.' },
      { quem: 'kira', texto: 'Paga quanto?' },
      { quem: 'lanterninha', texto: 'Psiu.' },
    ],
  },
  {
    id: 'teatro-titulo',
    andar: 620,
    titulo: 'Como se chama',
    falas: [
      { quem: 'icaro', texto: 'Se é para eu atuar, preciso saber o nome da peça.' },
      { quem: 'ponto', texto: '"A Noite em que Nada Aconteceu". Comédia em três atos.' },
      { quem: 'tome', texto: 'É engraçada?' },
      { quem: 'ponto', texto: 'O autor garantia que sim. Estreou na noite em que a cidade ficou muda. Azar de título.' },
    ],
  },
  {
    id: 'teatro-ensaio',
    andar: 680,
    titulo: 'Primeiro ensaio',
    falas: [
      { quem: 'replica', texto: 'Ícaro, a sua fala é "sim". Só "sim".' },
      { quem: 'icaro', texto: 'E se eu disser "sim, com toda a certeza deste mundo"?' },
      { quem: 'replica', texto: 'Aí a minha não encaixa.' },
      { quem: 'silencio', texto: 'Eu ganhei um papel. Entro no segundo ato e olho pela janela.' },
      { quem: 'lanterninha', texto: 'É o único que já sabe tudo de cor.' },
    ],
  },
  {
    id: 'teatro-lanterna',
    andar: 730,
    titulo: 'Para que serve a lanterna',
    falas: [
      { quem: 'ravi', texto: 'Você nunca aponta a luz para o palco.' },
      { quem: 'lanterninha', texto: 'Não é para isso. É para quem chega atrasado achar o lugar sem ter vergonha.' },
      { quem: 'ravi', texto: 'E alguém ainda vai chegar?' },
      { quem: 'lanterninha', texto: 'Troco a pilha todo dia.' },
    ],
  },
  {
    id: 'teatro-pagina',
    andar: 780,
    titulo: 'A última página',
    falas: [
      { quem: 'ponto', texto: 'Preciso contar uma coisa. Falta a última página do texto.' },
      { quem: 'replica', texto: 'Falta desde quando?' },
      { quem: 'ponto', texto: 'Desde sempre. O autor ia me entregar no intervalo. Eu vim soprando devagar para ninguém chegar lá.' },
      { quem: 'regente', texto: 'Conheço esse truque. Fiz isso com uma torre inteira.' },
    ],
  },
  {
    id: 'teatro-autor',
    andar: 870,
    titulo: 'Notícia do autor',
    falas: [
      { quem: 'kira', texto: 'Achei o autor de vocês. Vende pastel na rua de baixo.' },
      { quem: 'replica', texto: 'Ele perguntou de mim?' },
      { quem: 'kira', texto: 'Perguntou se a senhora ainda fazia a pausa antes do "boa noite". Disse que escreveu a peça inteira por causa dela.' },
      { quem: 'replica', texto: 'Eu esqueci uma palavra naquele teste. Não era pausa nenhuma.' },
      { quem: 'ponto', texto: 'Não conte. Eu sopro que era.' },
    ],
  },
  {
    id: 'teatro-final',
    andar: 960,
    titulo: 'O que ele respondeu',
    falas: [
      { quem: 'kira', texto: 'Pedi a última página. Ele mandou um guardanapo.' },
      { quem: 'ponto', texto: 'O que diz?' },
      { quem: 'kira', texto: '"Nunca escrevi. Eu queria ver o que vocês fariam."' },
      { quem: 'lanterninha', texto: 'Preciso sentar um pouco.' },
      { quem: 'silencio', texto: 'Aqui tem lugar.' },
    ],
  },
  {
    id: 'teatro-estreia',
    andar: 1060,
    titulo: 'Casa cheia',
    falas: [
      { quem: 'lanterninha', texto: 'Terceira fila completa. Quarta também. Tem gente em pé. Eu mandei sentar e ela me abraçou.' },
      { quem: 'replica', texto: 'Estou com medo.' },
      { quem: 'bruna', texto: 'Quarenta soldados já me disseram isso. Fale assim mesmo.' },
      { quem: 'replica', texto: 'Boa noite.' },
      { quem: 'regente', texto: 'A praça inteira respondeu.' },
    ],
  },
  {
    id: 'teatro-pano',
    andar: 1160,
    titulo: 'Cai o pano',
    falas: [
      { quem: 'tome', texto: 'Como terminou? Eu estava de costas, segurando a árvore.' },
      { quem: 'replica', texto: 'Cheguei na parte que faltava e disse o que me deu vontade. O Ponto largou o papel.' },
      { quem: 'ponto', texto: 'Pela primeira vez eu não sabia a próxima fala. Recomendo.' },
      { quem: 'lanterninha', texto: 'Chegou um atrasado bem no fim. Acendi a lanterna. Era o autor.' },
      { quem: 'silencio', texto: 'Ninguém bateu palma por uns segundos. Foi a melhor parte. Depois não parou mais.' },
    ],
  },
];
