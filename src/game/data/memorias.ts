import type { NomeIcone } from './icones';

export interface MemoriaDef {
  id: string;
  andar: number; // onde ela brilha
  titulo: string;
  texto: string;
}

export interface ColecaoDef {
  bonus: string; // o que completar a região dá, para sempre
  icone: NomeIcone;
  memorias: MemoriaDef[];
}

/** Uma coleção por região, na mesma ordem de TEMAS. Nunca trocar um id: eles vão no save. */
export const COLECOES: ColecaoDef[] = [
  {
    bonus: '+10% de dano',
    icone: 'arma',
    memorias: [
      { id: 'porao1', andar: 2, titulo: 'A última festa', texto: 'Na noite em que o Sino rachou, a cidade inteira estava na praça. Quem estava lá jura que não ouviu estrondo nenhum. Ouviu o silêncio chegando.' },
      { id: 'porao2', andar: 4, titulo: 'Copos na parede', texto: 'O pessoal do porão encostava copos na pedra para ouvir a música lá de cima. Os copos continuam aqui. Com o ouvido colado, ainda dá para pegar um pedaço de valsa.' },
      { id: 'porao3', andar: 6, titulo: 'A marcha da companhia', texto: 'Bruna marcava o passo da companhia no tambor. Quando os sons foram embora, quarenta soldados pararam no meio da rua, cada um com um pé no ar. A marcha deles está em algum lugar aqui em cima.' },
      { id: 'porao4', andar: 9, titulo: 'O que os monstros são', texto: 'Ninguém guardou os ecos, então eles vestiram o que acharam: pelo de rato, casca de barata, coroa de sapo. Quando perdem a luta, voltam a ser som. É por isso que brilham.' },
    ],
  },
  {
    bonus: '+2 s no relógio dos chefes',
    icone: 'relogio',
    memorias: [
      { id: 'saloes1', andar: 12, titulo: 'O convite', texto: 'Baile em honra do Grande Sino. Traje de gala. Pede-se aos convidados que não dancem perto da escada.' },
      { id: 'saloes2', andar: 15, titulo: 'A harpa de vidro', texto: 'Lúcia afinava a harpa pela própria voz. Naquela noite cantou uma nota, e a nota não voltou. Desde então procura, sala por sala, o fim da canção.' },
      { id: 'saloes3', andar: 18, titulo: 'A lista da porta', texto: 'O porteiro anotava todos os nomes. Ao lado de "Kira" ele escreveu outro, o verdadeiro, e alguém riscou com tanta força que o papel rasgou. O pedaço que falta não está aqui.' },
      { id: 'saloes4', andar: 23, titulo: 'Até o dia nascer', texto: 'O Conde pediu à orquestra que não parasse até o dia nascer. A orquestra obedeceu. O dia é que não nasceu.' },
    ],
  },
  {
    bonus: 'Habilidades voltam 10% mais rápido',
    icone: 'auto',
    memorias: [
      { id: 'biblioteca1', andar: 28, titulo: 'O livro de botânica', texto: 'Um livro sobre árvores caiu aberto no chão e ninguém fechou. Hoje as estantes dão folhas, e as folhas têm letra miúda.' },
      { id: 'biblioteca2', andar: 33, titulo: 'Carta para Ravi', texto: '"Aprendi a assobiar do jeito que você ensinou. Assobio na janela toda tarde, para você saber o caminho de casa." O irmão mais novo não pôs data. A janela, hoje, está muda.' },
      { id: 'biblioteca3', andar: 39, titulo: 'A oração pela metade', texto: 'Tomé conduzia a oração da noite quando o som acabou no meio de uma palavra. Nunca lembrou qual era. A margem deste livro tem quarenta tentativas, todas riscadas.' },
      { id: 'biblioteca4', andar: 46, titulo: 'Registro de subidas', texto: 'O Arquivista anotava cada grupo que subia a torre. A primeira página tem seis nomes. A segunda tem os mesmos seis. A terceira também.' },
    ],
  },
  {
    bonus: '+15% de ouro',
    icone: 'ouro',
    memorias: [
      { id: 'forja1', andar: 54, titulo: 'O molde do Sino', texto: 'Para o bronze cantar, cada família jogou na fornalha alguma coisa que fazia barulho: um guizo, uma panela, a fechadura da porta. O Sino era feito de todo mundo.' },
      { id: 'forja2', andar: 63, titulo: 'O toque de retirada', texto: 'Ícaro estava com a ordem na mão e a trombeta na boca. Esperou mais um instante, achando que ainda dava para vencer. O toque nunca saiu. O metal continua quente.' },
      { id: 'forja3', andar: 74, titulo: 'A medida da rachadura', texto: 'Anotação do Mestre da Forja: "Não foi pancada de fora. Alguma coisa bateu por dentro, com muita força, bem na hora em que o Sino tocou."' },
      { id: 'forja4', andar: 88, titulo: 'Pegadas na fuligem', texto: 'Seis pares de botas subiram esta escada antes de vocês. Nenhum desceu. Bruna pôs o pé em cima de uma das marcas, só para comparar. Serviu direitinho.' },
    ],
  },
  {
    bonus: '+10% de Ecos ao tocar o Sino',
    icone: 'eco',
    memorias: [
      { id: 'ceu1', andar: 105, titulo: 'A cidade vista de cima', texto: 'Daqui dá para ver a praça. As pessoas ainda conversam, mexendo a boca, esperando que um dia saia alguma coisa.' },
      { id: 'ceu2', andar: 118, titulo: 'A primeira subida', texto: 'Na primeira vez, os seis chegaram ao topo sem perder ninguém. Tocaram o Sino para chamar a cidade de volta. Desceram contentes, sem reparar que tinham deixado alguma coisa lá em cima.' },
      { id: 'ceu3', andar: 134, titulo: 'O que o Sino guarda', texto: 'Cada badalada deixa no topo uma cópia de quem tocou. A primeira cópia ficou muito tempo sozinha. Para não esquecer quem era, repetia seis nomes em voz alta.' },
      { id: 'ceu4', andar: 146, titulo: 'A coroa', texto: 'Ela fez a coroa com lascas do Sino e a batuta com o que sobrou do badalo. Não tem rosto porque seis rostos não cabem em um. Rege cada subida esperando a que termine de outro jeito.' },
    ],
  },
];

export const MEMORIAS: MemoriaDef[] = COLECOES.flatMap((c) => c.memorias);
export const MEMORIA_POR_ID = Object.fromEntries(MEMORIAS.map((m) => [m.id, m])) as Record<string, MemoriaDef>;
