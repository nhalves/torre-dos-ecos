import type { DestinoId, HeroiId } from '../types';

export interface DestinoDef {
  id: DestinoId;
  nome: string;
  descricao: string;
  /** Depois do final da história. */
  descricaoDepois: string;
  horas: number;
  fragmentos: number; // vezes a referência do recorde
  chanceLembranca: number;
}

export const DESTINOS: DestinoDef[] = [
  { id: 'rio', nome: 'Rio parado', descricao: 'A água corre sem fazer barulho', descricaoDepois: 'A água voltou a fazer barulho, e ninguém mais dorme na margem', horas: 1, fragmentos: 6, chanceLembranca: 0.15 },
  { id: 'estrada', nome: 'Estrada dos sineiros', descricao: 'Por aqui passavam os que cuidavam dos sinos', descricaoDepois: 'Os sineiros voltaram e discutem quem toca primeiro', horas: 4, fragmentos: 20, chanceLembranca: 0.5 },
  { id: 'vilas', nome: 'Vilas mudas', descricao: 'Tem gente esperando notícias', descricaoDepois: 'O nome ficou, mas agora todo mundo fala ao mesmo tempo', horas: 8, fragmentos: 36, chanceLembranca: 1 },
];

export const DESTINO_POR_ID = Object.fromEntries(DESTINOS.map((d) => [d.id, d])) as Record<DestinoId, DestinoDef>;

export interface LembrancaDef {
  id: string;
  heroi: HeroiId;
  titulo: string;
  texto: string;
}

/** O que cada herói encontra fora da torre, em ordem. Nunca trocar um id: eles vão no save. */
export const LEMBRANCAS: LembrancaDef[] = [
  { id: 'bruna1', heroi: 'bruna', titulo: 'O quartel', texto: 'As camas continuam arrumadas, quarenta em fila. Bruna bateu o pé no chão, no tempo da marcha. Do outro lado da parede, alguém bateu de volta.' },
  { id: 'bruna2', heroi: 'bruna', titulo: 'Quarenta e uma figuras', texto: 'Um dos soldados desenhou a companhia inteira na parede do quartel. Eram quarenta, mas o desenho tem quarenta e uma figuras. A última carrega um tambor.' },
  { id: 'ravi1', heroi: 'ravi', titulo: 'A janela', texto: 'A janela do irmão fica sempre aberta. No parapeito há uma fila de pedrinhas, uma para cada tarde em que ele assobiou sem sair som nenhum.' },
  { id: 'ravi2', heroi: 'ravi', titulo: 'Dois dedos na boca', texto: 'O irmão mais novo cresceu. Reconheceu Ravi de longe, pôs dois dedos na boca e soprou. O vale continuou mudo. Ravi respondeu do mesmo jeito.' },
  { id: 'lucia1', heroi: 'lucia', titulo: 'A aula de canto', texto: 'A professora de Lúcia ainda dá aula. As alunas aprendem a respirar, a ficar de pé, a esperar a vez. No quadro está escrito: "A voz volta. Estejam prontas."' },
  { id: 'lucia2', heroi: 'lucia', titulo: 'Doze copos', texto: 'Numa taverna, Lúcia encheu doze copos e passou o dedo na borda de cada um. A água tremeu na ordem da canção. No fundo da sala, uma senhora acompanhou mexendo os lábios.' },
  { id: 'tome1', heroi: 'tome', titulo: 'A capela do rio', texto: 'Na capela, o povo passou a rezar com as mãos, um sinal para cada palavra. No meio da oração há um sinal que Tomé não conhecia.' },
  { id: 'tome2', heroi: 'tome', titulo: 'O sinal', texto: 'Tomé pediu que repetissem o sinal. Duas mãos abertas, uma devolvendo alguma coisa para a outra. Ele aprendeu o gesto antes de lembrar a palavra.' },
  { id: 'kira1', heroi: 'kira', titulo: 'O pedaço do papel', texto: 'Kira guardava o pedaço rasgado da lista da porta. Levou ao cartório, onde compararam a letra, olharam bem para ela e apontaram uma casa no alto do morro.' },
  { id: 'kira2', heroi: 'kira', titulo: 'A casa no morro', texto: 'Na madeira da porta há um nome entalhado, na altura de uma criança. O tempo comeu quase tudo, só sobrou a primeira letra. Kira passou o dedo por cima. Quando perguntaram, disse que não era nada.' },
  { id: 'icaro1', heroi: 'icaro', titulo: 'O campo de trigo', texto: 'No campo da última batalha hoje cresce trigo. Quem planta são os que voltaram de lá. Ícaro contou as pessoas duas vezes. Eram muito mais do que ele pensava.' },
  { id: 'icaro2', heroi: 'icaro', titulo: 'O recado no chão', texto: 'Um velho soldado escreveu na terra com um graveto: "Ninguém esperou o toque. A gente viu você baixar a trombeta e correu. Deu tempo."' },
];

/** Uma por herói, depois do final da história e de achar as duas lembranças. Não contam para a promoção. */
export const NOTICIAS: LembrancaDef[] = [
  { id: 'bruna3', heroi: 'bruna', titulo: 'O desfile', texto: 'A companhia desfilou pela rua principal, quarenta soldados e um tambor. No fim Bruna errou uma batida de propósito, e os quarenta erraram junto.' },
  { id: 'ravi3', heroi: 'ravi', titulo: 'Músicas inteiras', texto: 'O irmão agora assobia músicas inteiras. Ravi escuta da estrada, sentado na mala. Da janela dá para ver a mala, mas não o Ravi.' },
  { id: 'lucia3', heroi: 'lucia', titulo: 'A última fila', texto: 'A professora apagou o quadro e escreveu "Ela voltou". Lúcia sentou na última fila. Ninguém conseguiu cantar, de tanto que riam.' },
  { id: 'tome3', heroi: 'tome', titulo: 'Duas vezes', texto: 'A oração voltou a ter som, mas o povo não largou os sinais. Agora dizem "obrigado" duas vezes, uma com a boca e outra com as mãos.' },
  { id: 'kira3', heroi: 'kira', titulo: 'A chave', texto: 'A casa no morro mandou uma cópia da chave para Kira. Ela agradeceu, guardou no bolso e entrou pela janela, por hábito.' },
  { id: 'icaro3', heroi: 'icaro', titulo: 'A hora do almoço', texto: 'Ícaro tocou a retirada perto do meio-dia, e o campo inteiro largou a foice. Virou costume. Ninguém mais almoça antes do toque.' },
];

export const LEMBRANCA_POR_ID = Object.fromEntries([...LEMBRANCAS, ...NOTICIAS].map((l) => [l.id, l])) as Record<string, LembrancaDef>;
