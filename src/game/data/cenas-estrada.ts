// Conversas da estrada: a primeira carta e o que cada cidade deixou. Os ids vão no save.
import type { CidadeId } from '../types';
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
      { quem: 'silencio', texto: 'Há mais três cidades no mapa. Elas ainda não escreveram. Gosto de cidades que esperam.' },
    ],
  },
];

export const CARTA_DA_ESTRADA = 'estrada-carta';
export const CENA_DA_CIDADE: Record<CidadeId, string> = { falatorio: 'estrada-falatorio', vidraca: 'estrada-vidraca', contramao: 'estrada-contramao' };
