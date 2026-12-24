import type { HeroiId } from '../types';

export interface Fala {
  /** Fala de herói só aparece se ele estiver no grupo. */
  quem: 'regente' | 'silencio' | 'reflexo' | 'replica' | 'lanterninha' | 'ponto' | 'galo' | 'chaleira' | 'vizinha' | 'carteiro' | HeroiId;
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

export interface VozDef {
  heroi: HeroiId;
  titulo: string;
  falas: Fala[];
}

/** A cada vitória sobre a Regente ela devolve uma voz, nesta ordem. A última abre o final. */
export const VOZES: VozDef[] = [
  {
    heroi: 'bruna',
    titulo: 'A marcha',
    falas: [
      { quem: 'regente', texto: 'Esta é sua, Bruna. Quarenta soldados com um pé no ar, esperando o próximo tempo.' },
      { quem: 'bruna', texto: 'Um, dois. Um, dois. Eu tinha esquecido que era só isso.' },
      { quem: 'regente', texto: 'Era só isso. Leve. Eles já podem pisar.' },
    ],
  },
  {
    heroi: 'ravi',
    titulo: 'O assobio',
    falas: [
      { quem: 'regente', texto: 'Um assobio de fim de tarde. Deixei perto da janela, para não abafar.' },
      { quem: 'ravi', texto: 'É ele. Desafina no mesmo lugar que eu.' },
      { quem: 'regente', texto: 'Responda na descida, Ravi. Tem alguém na janela há muito tempo.' },
    ],
  },
  {
    heroi: 'lucia',
    titulo: 'A canção',
    falas: [
      { quem: 'regente', texto: 'A nota que não voltou. Passei todo esse tempo com ela na garganta.' },
      { quem: 'lucia', texto: 'Então era você. Eu ouvia alguém cantando comigo, sempre uma sala à frente.' },
      { quem: 'regente', texto: 'Eu só sabia a sua parte. O fim é você quem canta.' },
    ],
  },
  {
    heroi: 'tome',
    titulo: 'A oração',
    falas: [
      { quem: 'regente', texto: 'Vinte e sete tentativas na margem do livro, Tomé. E a palavra era curta.' },
      { quem: 'tome', texto: 'Qual era?' },
      { quem: 'regente', texto: 'Obrigado.' },
      { quem: 'tome', texto: 'Claro que era. Que vergonha.' },
    ],
  },
  {
    heroi: 'icaro',
    titulo: 'A retirada',
    falas: [
      { quem: 'regente', texto: 'O toque que você não deu. Nunca soou, Ícaro. Só ficou quente aqui dentro.' },
      { quem: 'icaro', texto: 'Se eu tivesse tocado, eles teriam voltado.' },
      { quem: 'regente', texto: 'Toque agora. Eles já voltaram, Ícaro. Quem falta é você.' },
    ],
  },
  {
    heroi: 'kira',
    titulo: 'O nome',
    falas: [
      { quem: 'regente', texto: 'Falta o seu. Riscaram do papel, mas eu repeti todas as noites.' },
      { quem: 'kira', texto: 'Não diga alto.' },
      { quem: 'regente', texto: 'Chegue perto, então.' },
      { quem: 'kira', texto: 'É bonito. Eu tinha medo que não fosse.' },
      { quem: 'regente', texto: 'Pronto. São seis. Não sobrou nada de vocês aqui em cima. Subam comigo até o Sino.' },
    ],
  },
];

export const VOZ_POR_HEROI = Object.fromEntries(VOZES.map((v) => [v.heroi, v])) as Record<HeroiId, VozDef>;

/** O final, quadro a quadro. */
export const FINAL_TEXTOS = {
  coroa: 'A Regente tirou a coroa e encostou na rachadura do Sino. Serviu. Não ia durar, mas uma badalada bastava. Era dali que as lascas tinham saído.',
  badalada: 'Tocaram os sete. Desta vez ninguém ficou para trás no topo, e o som também não. Desceu a escada, andar por andar, abrindo as portas.',
  panela: 'Na praça, alguém deixou cair uma panela. Todo mundo virou para olhar. Fazia anos que uma panela não fazia barulho.',
};

/** O que cada um fez com a voz que voltou. */
export const DEPOIS: { heroi: HeroiId; texto: string }[] = [
  { heroi: 'bruna', texto: 'Bateu dois tempos no tambor. Quarenta soldados terminaram o passo e pediram desculpa pelo atraso.' },
  { heroi: 'ravi', texto: 'Assobiou da estrada. A janela respondeu antes de ele dobrar a esquina.' },
  { heroi: 'lucia', texto: 'Cantou até o fim. Depois do fim, inventou mais um pedaço.' },
  { heroi: 'tome', texto: 'Terminou a oração da noite. Ninguém se levantou para ir embora.' },
  { heroi: 'icaro', texto: 'Tocou a retirada no campo de trigo. Todo mundo já estava em casa. Faltava ele.' },
  { heroi: 'kira', texto: 'Disse o nome de verdade uma vez só, para quem perguntou direito.' },
];
