// Conversas da estrada: a primeira carta e o que cada cidade deixou. Os ids vão no save.
import type { Casa, CidadeId } from '../types';
import type { CenaDef } from './regente';

export const CENAS_DA_ESTRADA: CenaDef[] = [
  {
    id: 'estrada-carta',
    andar: 900,
    titulo: 'Uma carta de fora',
    falas: [
      { quem: 'kira', texto: 'Carta. De uma cidade chamada Falatório. Oito páginas, frente e verso.' },
      { quem: 'regente', texto: 'O que eles querem?' },
      { quem: 'kira', texto: 'A música de vocês chegou lá pela estrada. Agora metade da cidade diz que ela termina para cima, e a outra metade diz que não.' },
      { quem: 'icaro', texto: 'E como ela termina?' },
      { quem: 'lucia', texto: 'Depende de quem está ouvindo.' },
      { quem: 'silencio', texto: 'Tem lugar na carroça? Posso ir atrás. Não faço barulho.' },
    ],
  },
  {
    id: 'estrada-falatorio',
    andar: 900,
    titulo: 'Não deu para falar',
    falas: [
      { quem: 'silencio', texto: 'Tentei me apresentar a noite toda. Toda vez que eu abria a boca, alguém já estava respondendo.' },
      { quem: 'bruna', texto: 'E como você se sentiu?' },
      { quem: 'silencio', texto: 'Descansado. Lá ninguém precisa de mim para nada.' },
      { quem: 'ravi', texto: 'Eles ainda estão discutindo o final.' },
      { quem: 'silencio', texto: 'Agora são três finais. Achei generoso.' },
    ],
  },
  {
    id: 'estrada-vidraca',
    andar: 1000,
    titulo: 'Convidado de honra',
    falas: [
      { quem: 'silencio', texto: 'Em Vidraça me deram a melhor cadeira. Bateram palmas para mim com a ponta dos dedos.' },
      { quem: 'tome', texto: 'O que você fez para merecer?' },
      { quem: 'silencio', texto: 'Fiquei sentado. Disseram que nunca ninguém tinha feito isso tão bem.' },
      { quem: 'icaro', texto: 'A mim, pediram para respirar mais devagar.' },
      { quem: 'silencio', texto: 'Eu guardei uma taça. Ela ainda está soando. Se vocês pararem de falar, dá para ouvir.' },
    ],
  },
  {
    id: 'estrada-contramao',
    andar: 1100,
    titulo: 'A despedida veio antes',
    falas: [
      { quem: 'kira', texto: 'Alguém entendeu Contramão?' },
      { quem: 'silencio', texto: 'Eu. Lá a pessoa agradece primeiro e pede depois. Se tivessem me pedido o minuto assim, eu saberia quando acabava.' },
      { quem: 'regente', texto: 'Eu disse que sentia muito, e só depois contei por quê. Vai ver eu sou de lá.' },
      { quem: 'lucia', texto: 'Na saída deram as boas-vindas. Chorei do mesmo jeito.' },
      { quem: 'silencio', texto: 'Há mais três cidades no mapa. A última nem sabe que a gente existe. Gosto dessa.' },
    ],
  },
  {
    id: 'estrada-trespassos',
    andar: 1200,
    titulo: 'Quem dança com ele',
    falas: [
      { quem: 'silencio', texto: 'Me tiraram para dançar. Avisei que eu não fazia barulho.' },
      { quem: 'lucia', texto: 'E o que responderam?' },
      { quem: 'silencio', texto: 'Que o segundo passo é meu. Ninguém pisa forte nele, e sem ele todo mundo cai.' },
      { quem: 'tome', texto: 'Eu dancei com uma vassoura. Ela conduz bem.' },
      { quem: 'bruna', texto: 'Um, dois, três. Agora não consigo mais marchar.' },
    ],
  },
  {
    id: 'estrada-virafolha',
    andar: 1250,
    titulo: 'Arquivado',
    falas: [
      { quem: 'kira', texto: 'Eles têm uma prateleira só para o que já ouviram. Nós estamos nela, entre um espirro e um trovão.' },
      { quem: 'silencio', texto: 'Perguntei se eu também estava lá.' },
      { quem: 'regente', texto: 'Estava?' },
      { quem: 'silencio', texto: 'Disseram que nunca me ouviram duas vezes iguais. Não souberam onde guardar.' },
      { quem: 'icaro', texto: 'Depois daqui a estrada vai até o rio, e acaba.' },
    ],
  },
  {
    id: 'estrada-outramargem',
    andar: 1300,
    titulo: 'Agora é a vez deles',
    falas: [
      { quem: 'silencio', texto: 'Não vão embora ainda. Eles pediram para vocês ficarem na beira do rio.' },
      { quem: 'icaro', texto: 'Para tocar de novo?' },
      { quem: 'silencio', texto: 'Para não tocar. Passaram a semana escrevendo uma música e têm vergonha de pedir silêncio.' },
      { quem: 'bruna', texto: 'E você, não ajuda?' },
      { quem: 'silencio', texto: 'Eu já estou lá. Alguém precisava guardar o lugar.' },
    ],
  },
  {
    id: 'estrada-volta',
    andar: 1300,
    titulo: 'O caminho de volta',
    falas: [
      { quem: 'regente', texto: 'Vocês voltaram com uma música que não é nossa.' },
      { quem: 'lucia', texto: 'Já é um pouco. O Ravi veio assobiando a segunda parte errada.' },
      { quem: 'ravi', texto: 'Errada para eles. Aqui vai ser a certa.' },
      { quem: 'silencio', texto: 'Uma vez me pediram um minuto. Hoje eu dei uma volta inteira, e no fim ninguém bateu palma. Ficaram ouvindo o rio.' },
      { quem: 'regente', texto: 'E como se chama o que você fez lá?' },
      { quem: 'silencio', texto: 'Plateia. Acho que levo jeito.' },
    ],
  },
];

export const CARTA_DA_ESTRADA = 'estrada-carta';
/** Depois que Outra Margem responde. */
export const CENA_DA_VOLTA = 'estrada-volta';
export const CENA_DA_CIDADE: Record<CidadeId, string> = {
  falatorio: 'estrada-falatorio', vidraca: 'estrada-vidraca', contramao: 'estrada-contramao', trespassos: 'estrada-trespassos', virafolha: 'estrada-virafolha', outramargem: 'estrada-outramargem',
};

/** A música que Outra Margem escreveu para responder. O grupo a leva para casa. */
export const MUSICA_DA_MARGEM: Casa[] = ['nave', 'moda', '', 'assobio', 'procissao', 'tinido', '', 'amem'];

/** O que se vê enquanto ela toca, um compasso por linha. */
export const LINHAS_DA_MARGEM = [
  'Uma janela acende. Alguém aprendeu uma nota.',
  'O vizinho acende a dele e completa.',
  'Eles param. Do lado de cá ninguém respira.',
  'É a música de vocês, contada por quem só ouviu metade.',
  'A outra metade eles inventaram.',
  'Bruna guardou as baquetas. Ícaro sentou no chão.',
  'Pela primeira vez, a pausa é para vocês.',
  'E a última luz acende no fim da rua.',
];
