import type { HeroiId } from '../types';

/** O que aconteceu enquanto a pessoa estava fora. Nunca trocar um id: eles vão no save. */
export interface AusenciaDef {
  id: string;
  /** Rosto ao lado do texto. */
  quem: HeroiId | 'regente';
  /** Quem precisa estar na torre (além de `quem`, que sempre precisa). */
  com?: HeroiId;
  /** Só nesta região (ordem de TEMAS). */
  regiao?: number;
  /** Só quando `quem` está em viagem: é um recado dele. */
  viajando?: boolean;
  horasMin?: number;
  /** Antes ou depois do final da história. Sem valor, tanto faz. */
  final?: boolean;
  /** Só depois de a Regente devolver a voz de `quem`. */
  comVoz?: boolean;
  /** Só depois do minuto de silêncio. */
  minuto?: boolean;
  texto: string;
}

export const AUSENCIAS: AusenciaDef[] = [
  // Porão Úmido
  { id: 'porao-ravi', quem: 'ravi', regiao: 0, texto: 'Ravi deu nome a três ratos. Um deles já atende.' },
  { id: 'porao-bruna', quem: 'bruna', regiao: 0, texto: 'Bruna marcou o passo numa poça do corredor. Do outro lado, um sapo entrou no segundo tempo.' },
  { id: 'porao-tome', quem: 'tome', regiao: 0, texto: 'Tomé benzeu a umidade da parede. Ela continua lá, mas com mais respeito.' },
  { id: 'porao-kira', quem: 'kira', regiao: 0, texto: 'Kira abriu uma porta trancada. Atrás havia outra porta trancada. Ela adorou.' },
  // Salões Esquecidos
  { id: 'saloes-lucia', quem: 'lucia', regiao: 1, texto: 'Lúcia esbarrou na harpa de vidro. Pediram desculpa ao mesmo tempo.' },
  { id: 'saloes-icaro', quem: 'icaro', regiao: 1, texto: 'Uma armadura vazia tirou Ícaro para dançar. Ele disse que ela conduz muito bem.' },
  { id: 'saloes-kira', quem: 'kira', regiao: 1, texto: 'Kira voltou com sete colheres de prata e cara de quem não esteve no salão.' },
  { id: 'saloes-bruna', quem: 'bruna', regiao: 1, texto: 'Faltava um par na valsa. Bruna ficou parada na beira da pista até alguém mandar ela ir.' },
  // Biblioteca Viva
  { id: 'biblioteca-tome', quem: 'tome', regiao: 2, texto: 'Tomé foi devolver um livro. A coruja calculou a multa: trinta e um anos de atraso.' },
  { id: 'biblioteca-ravi', quem: 'ravi', regiao: 2, texto: 'Um livro anotou o assobio de Ravi na margem. Desafinado, mas com letra bonita.' },
  { id: 'biblioteca-lucia', quem: 'lucia', regiao: 2, texto: 'Lúcia tocou a harpa para as estantes. As folhas se viraram para ouvir melhor.' },
  { id: 'biblioteca-icaro', quem: 'icaro', regiao: 2, texto: 'Ícaro segurou uma estante que ia cair. Passou a tarde assim, lendo as lombadas.' },
  // Forja Rubra
  { id: 'forja-bruna', quem: 'bruna', regiao: 3, texto: 'Bruna esquentou a marmita na salamandra. As duas agora se cumprimentam.' },
  { id: 'forja-kira', quem: 'kira', regiao: 3, texto: 'Kira tentou furtar uma brasa. Devolveu na hora.' },
  { id: 'forja-ovo', quem: 'icaro', com: 'ravi', regiao: 3, texto: 'O escudo de Ícaro ficou em brasa. Ravi fritou um ovo nele sem pedir licença.' },
  { id: 'forja-tome', quem: 'tome', regiao: 3, texto: 'Tomé contou as batidas da bigorna até dormir. Acordou sem perder a conta.' },
  // Céu Partido
  { id: 'ceu-lucia', quem: 'lucia', regiao: 4, comVoz: true, texto: 'Lúcia cantou para o vazio. O vazio esperou a música acabar antes de voltar a ser vazio.' },
  { id: 'ceu-ravi', quem: 'ravi', regiao: 4, texto: 'Ravi soltou uma flecha para baixo e ficou contando. Desistiu no quatrocentos.' },
  { id: 'ceu-kira', quem: 'kira', regiao: 4, texto: 'Disseram a Kira que não dava para pular daquela pedra para a outra. Dava.' },
  { id: 'ceu-tome', quem: 'tome', regiao: 4, texto: 'Lá de cima Tomé reconheceu o telhado da capela. Acenou, por via das dúvidas.' },
  // Relojoaria Parada
  { id: 'relojoaria-bruna', quem: 'bruna', regiao: 5, texto: 'Bruna acertou o passo com um relógio parado. Marchou duas horas sem sair do lugar.' },
  { id: 'relojoaria-tome', quem: 'tome', regiao: 5, texto: 'Tomé perguntou as horas a um cuco. Está até agora tentando encerrar a conversa.' },
  { id: 'relojoaria-kira', quem: 'kira', regiao: 5, texto: 'Kira guardou cinco minutos no bolso. Diz que é para uma emergência.' },
  { id: 'relojoaria-icaro', quem: 'icaro', regiao: 5, texto: 'Ícaro deu corda em si mesmo, por via das dúvidas. Não parou quieto desde então.' },
  // Mar de Dentro
  { id: 'mar-ravi', quem: 'ravi', regiao: 6, texto: 'Ravi pescou uma bota, um suspiro e meia conversa. Devolveu a conversa, que era particular.' },
  { id: 'mar-lucia', quem: 'lucia', regiao: 6, comVoz: true, texto: 'Lúcia cantou debaixo da água. As bolhas subiram e estouraram na ordem certa.' },
  { id: 'mar-icaro', quem: 'icaro', regiao: 6, texto: 'O escudo de Ícaro boia. Ele ofereceu carona a todos e cobrou só de Kira.' },
  { id: 'mar-tome', quem: 'tome', regiao: 6, texto: 'Tomé pôs uma concha no ouvido e ouviu alguém pondo uma concha no ouvido.' },
  // O Avesso
  { id: 'avesso-kira', quem: 'kira', regiao: 7, texto: 'Kira achou a porta dos fundos da torre. Do outro lado era a porta da frente.' },
  { id: 'avesso-lucia', quem: 'lucia', regiao: 7, comVoz: true, texto: 'Lúcia cantou de trás para a frente e o eco respondeu do jeito certo.' },
  { id: 'avesso-bruna', quem: 'bruna', regiao: 7, texto: 'Bruna descobriu que aqui o pé esquerdo é o direito. Está reaprendendo a marchar.' },
  { id: 'avesso-ravi', quem: 'ravi', regiao: 7, minuto: true, texto: 'O Silêncio sentou perto de Ravi para ouvir a viola. Foi o melhor público que ele já teve.' },
  // Dois a dois
  { id: 'par-avancar', quem: 'bruna', com: 'icaro', texto: 'Bruna e Ícaro disputaram quem ficava mais tempo de pé. Empataram sentados.' },
  { id: 'par-roda', quem: 'ravi', com: 'bruna', texto: 'Ravi desafinou a viola só para irritar Bruna. Ela errou o tempo só para responder. Ficou bom.' },
  { id: 'par-vidro', quem: 'lucia', com: 'ravi', texto: 'Lúcia congelou a água do cantil para Ravi treinar pontaria. Agora falta água.' },
  { id: 'par-missa', quem: 'tome', com: 'lucia', texto: 'Tomé roncou em dó a noite inteira. Lúcia aproveitou para afinar a harpa.' },
  { id: 'par-oferenda', quem: 'kira', com: 'tome', texto: 'Sumiu uma moeda da sacola de Tomé. Depois apareceram duas. Kira não quis comentar.' },
  { id: 'par-porta', quem: 'kira', com: 'icaro', texto: 'Ícaro ensinou Kira a bater na porta antes de entrar. Ela bateu, já do lado de dentro.' },
  // Ausências longas
  { id: 'longe-cadeira', quem: 'bruna', horasMin: 8, texto: 'Puseram um banco a mais perto da fogueira. Quando alguém vai sentar nele, Bruna pigarreia.' },
  { id: 'longe-aposta', quem: 'ravi', horasMin: 8, texto: 'Apostaram a que horas você voltava. Ravi ganhou duas moedas e não conta como.' },
  { id: 'longe-guarda', quem: 'icaro', horasMin: 20, texto: 'Ícaro ficou de guarda bem na escada por onde você chega. Disse que era por causa do vento.' },
  { id: 'longe-prato', quem: 'tome', horasMin: 48, texto: 'Tomé guardou um prato para você. Já é o terceiro.' },
  // Recados de quem está em viagem
  { id: 'recado-bruna', quem: 'bruna', viajando: true, texto: 'Chegou recado de Bruna. A estrada é boa, mas muito plana. Ela sente falta de degrau.' },
  { id: 'recado-ravi', quem: 'ravi', viajando: true, texto: 'Chegou recado de Ravi, com o desenho de um pato. No verso, outro pato.' },
  { id: 'recado-lucia', quem: 'lucia', viajando: true, texto: 'Chegou recado de Lúcia. É uma partitura, com o título "O que o rio faria".' },
  { id: 'recado-tome', quem: 'tome', viajando: true, texto: 'Chegou recado de Tomé. São três páginas, duas delas sobre sopa.' },
  { id: 'recado-kira', quem: 'kira', viajando: true, texto: 'Chegou recado de Kira, dentro da carteira do mensageiro. Ele ainda não percebeu.' },
  { id: 'recado-icaro', quem: 'icaro', viajando: true, texto: 'Chegou recado de Ícaro: "Tudo em ordem." Sublinhado duas vezes.' },
  // Depois do final
  { id: 'depois-kira', quem: 'kira', final: true, texto: 'Uma criança gritou o nome de Kira lá na praça, o de verdade. Ela desceu correndo e disse que ia buscar água.' },
  { id: 'depois-ravi', quem: 'ravi', final: true, texto: 'No fim da tarde a janela assobiou. Ravi parou a luta para responder, e o monstro esperou.' },
  { id: 'depois-regente', quem: 'regente', final: true, texto: 'A Regente desceu para ver como vocês estavam. Corrigiu a postura de todo mundo e subiu de novo.' },
  { id: 'depois-lucia', quem: 'lucia', final: true, texto: 'Lúcia cantou alto demais e um lustre aplaudiu. Ela pediu desculpa ao lustre.' },
  { id: 'depois-bruna', quem: 'bruna', final: true, texto: 'Um menino da praça pediu o autógrafo de Bruna em um tambor. Ela assinou em quatro tempos.' },
  { id: 'depois-tome', quem: 'tome', final: true, texto: 'Pediram a Tomé uma oração curta para antes do almoço. Ele fez uma tão curta que ninguém notou.' },
  { id: 'minuto-silencio', quem: 'regente', minuto: true, texto: 'O Silêncio passou por aqui enquanto vocês dormiam. Ajeitou os cobertores e não acordou ninguém.' },
  { id: 'minuto-kira', quem: 'kira', minuto: true, texto: 'Kira tentou furtar um cartão do Silêncio. Estava escrito: "Pode ficar com este".' },
  { id: 'depois-icaro', quem: 'icaro', final: true, texto: 'Um sino pequeno tocou na praça. Ícaro correu para o escudo. Era só o almoço.' },
];

export const AUSENCIA_POR_ID = Object.fromEntries(AUSENCIAS.map((a) => [a.id, a])) as Record<string, AusenciaDef>;
