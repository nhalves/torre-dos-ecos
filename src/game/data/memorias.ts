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
      { id: 'biblioteca3', andar: 39, titulo: 'A oração pela metade', texto: 'Tomé conduzia a oração da noite quando o som acabou no meio de uma palavra. Nunca lembrou qual era. A margem deste livro tem vinte e sete tentativas, todas riscadas.' },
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
      { id: 'ceu2', andar: 118, titulo: 'A primeira subida', texto: 'Na primeira vez, os seis chegaram ao topo sem perder ninguém. A cidade ainda tinha som, e o Sino era novo. Tocaram para estrear. Quando a badalada acabou já estavam lá embaixo, contentes, sem reparar que tinham deixado alguma coisa lá em cima.' },
      { id: 'ceu3', andar: 134, titulo: 'O que o Sino guarda', texto: 'Cada badalada deixa no topo uma cópia de quem tocou. A primeira cópia ficou muito tempo sozinha. Para não esquecer quem era, repetia seis nomes em voz alta.' },
      { id: 'ceu4', andar: 146, titulo: 'A coroa', texto: 'Ela fez a coroa com lascas do Sino e a batuta com o que sobrou do badalo. Não tem rosto porque seis rostos não cabem em um. Rege cada subida esperando a que termine de outro jeito.' },
    ],
  },
  {
    bonus: 'Golpes no anel 25% mais fortes',
    icone: 'alvo',
    memorias: [
      { id: 'relojoaria1', andar: 156, titulo: 'Nove e doze', texto: 'Todos os relógios daqui marcam nove e doze, a hora em que o Sino rachou. O Relojoeiro continua dando corda, um por um, por educação.' },
      { id: 'relojoaria2', andar: 167, titulo: 'A encomenda', texto: 'A cidade pediu um relógio que nunca passasse da meia-noite, para a festa não acabar. O Relojoeiro avisou que dava para fazer. Avisou também que ninguém ia gostar.' },
      { id: 'relojoaria3', andar: 179, titulo: 'O tempo de Ícaro', texto: 'Numa gaveta com o nome de Ícaro estava guardado o instante que ele esperou antes de tocar a retirada. Cabia na palma da mão. Ele achava que tinha sido muito maior.' },
      { id: 'relojoaria4', andar: 193, titulo: 'Tique sem taque', texto: 'Cada relógio perdeu o taque e ficou só com o tique. A água que pinga do teto cai no intervalo certinho. O som desceu daqui para algum lugar com muita água.' },
    ],
  },
  {
    bonus: 'Duetos 25% mais fortes',
    icone: 'alvorada',
    memorias: [
      { id: 'mar1', andar: 212, titulo: 'De onde vem a água', texto: 'Quando a cidade ficou muda, tudo que as pessoas iam dizer e não disseram precisou ir para algum lugar. Escorreu para cá. É por isso que o mar tem gosto de choro e, às vezes, de piada.' },
      { id: 'mar2', andar: 236, titulo: 'O farol', texto: 'O Faroleiro acendia a luz para quem enxergava e tocava a buzina para quem não enxergava. Quando a buzina calou, ele desceu na água para avisar os barcos de perto.' },
      { id: 'mar3', andar: 261, titulo: 'A nota mais grave', texto: 'A Baleia cantava tão grave que a cidade sentia no chão e achava que era fome. Hoje todo mundo janta na hora certa e continua com a impressão de que falta alguma coisa.' },
      { id: 'mar4', andar: 288, titulo: 'Garrafa com recado', texto: 'Dentro da garrafa havia um "boa noite" que Bruna não chegou a dar ao último soldado da fila. Ela tirou a rolha devagar, para não derramar.' },
    ],
  },
  {
    bonus: '+2 de Bronze ao refundir o Sino',
    icone: 'sino',
    memorias: [
      { id: 'avesso1', andar: 312, titulo: 'A costura', texto: 'Vista do avesso, a torre é um pano. Os andares estão presos uns nos outros por uma linha só, e a linha é de bronze.' },
      { id: 'avesso2', andar: 334, titulo: 'Os outros seis', texto: 'Do lado de cá, seis pessoas descem a escada na mesma hora em que vocês sobem. Kira jura que uma delas acenou primeiro.' },
      { id: 'avesso3', andar: 362, titulo: 'Um minuto', texto: 'O Silêncio não veio roubar nada. Na noite da festa alguém pediu um minuto dele, e ele veio, porque é educado. Ninguém avisou quando o minuto acabou.' },
      { id: 'avesso4', andar: 391, titulo: 'A receita do bronze', texto: 'Riscado na parede, com a letra do Mestre da Forja: "Sino rachado não se cola. Derrete, junta de novo e escuta. Ele volta sabendo uma nota a mais."' },
    ],
  },
  {
    bonus: 'A entrada direta começa 50 andares mais perto do recorde',
    icone: 'escada',
    memorias: [
      { id: 'manha1', andar: 1312, titulo: 'Volto já', texto: 'O papel está preso na porta da padaria. O forno continua quente. Lá dentro é a mesma fornada desde a festa, sempre a dois minutos de ficar pronta.' },
      { id: 'manha2', andar: 1336, titulo: 'O varal', texto: 'Roupa de festa secando na corda. Alguém lavou a mancha de vinho antes de deitar, porque achou que ia usar de novo na semana seguinte.' },
      { id: 'manha3', andar: 1362, titulo: 'A lista na parede', texto: '"Amanhã: comprar linha, devolver a escada, pedir desculpa para a minha irmã." Kira leu duas vezes, passou o dedo no último item e não disse nada.' },
      { id: 'manha4', andar: 1391, titulo: 'A primeira luz', texto: 'O sol chegou aqui em cima antes de chegar na praça. Bateu primeiro no bronze do Sino, e o Sino fez um som baixinho, como quem se espreguiça.' },
    ],
  },
];

export const MEMORIAS: MemoriaDef[] = COLECOES.flatMap((c) => c.memorias);
export const MEMORIA_POR_ID = Object.fromEntries(MEMORIAS.map((m) => [m.id, m])) as Record<string, MemoriaDef>;
