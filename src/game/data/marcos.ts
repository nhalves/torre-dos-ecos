export interface MarcoDef {
  /** O id da cena que conta essa parte, como fica em `cenas`. */
  id: string;
  texto: string;
}

/** Uma frase para cada virada da história, para quem voltou e perdeu o fio. */
export const MARCOS: MarcoDef[] = [
  { id: 'abertura', texto: 'Na noite da festa, o Grande Sino rachou, e o som do mundo inteiro subiu para a torre. Bruna foi atrás dele.' },
  { id: 'voz', texto: 'Na escada, uma voz chamou Bruna pelo nome, como se já tivesse visto esta subida.' },
  { id: 'baile', texto: 'Ravi viu alguém de coroa no fim do salão. A voz disse que ele sempre vê, e sempre esquece.' },
  { id: 'sino', texto: 'O Sino aceita ser tocado. Quem toca volta ao começo mais forte, mas a voz avisou que alguém fica.' },
  { id: 'paginas', texto: 'O registro da biblioteca repete os mesmos seis nomes, página após página. O grupo já subiu esta torre antes.' },
  { id: 'rachadura', texto: 'O Sino rachou por dentro. Quem bateu foi a dona da voz, presa em um som que não acabava.' },
  { id: 'nuvens', texto: 'Lúcia reconheceu a própria voz na fala dela. As seis vozes perdidas ficavam guardadas no andar 150.' },
  { id: 'verdade', texto: 'Ela é a Regente: o eco dos seis, que ficou no topo na primeira vez que tocaram o Sino. Promete devolver uma voz a cada derrota.' },
  { id: 'final', texto: 'A Regente fechou a rachadura com a coroa, e os sete tocaram o Sino juntos. O som voltou para a praça.' },
  { id: 'insonia', texto: 'A cidade recuperou o som e perdeu o sono: ninguém quer parar de fazer barulho, com medo de ficar mudo de novo.' },
  { id: 'cartao', texto: 'No Avesso mora O Silêncio. Pediram um minuto dele na noite da festa, e ninguém avisou quando acabou.' },
  { id: 'concertos', texto: 'O Silêncio pediu uma música que ele não soubesse como acaba. O grupo começou a escrever a própria.' },
  { id: 'confissao', texto: 'Quem pediu o minuto foi a Regente. Ela dormiu, e a cidade ficou muda por anos.' },
  { id: 'combinado', texto: 'Combinaram fazer direito desta vez: um minuto inteiro de silêncio, com os seis, os reflexos deles, a Regente e O Silêncio.' },
  { id: 'minuto', texto: 'Guardaram o minuto juntos, e a cidade dormiu. O Silêncio ganhou uma chave.' },
  { id: 'cidade', texto: 'A cidade inteira já canta a música do grupo, cada um do seu jeito.' },
  { id: 'teatro-ensaio', texto: 'Nos andares altos, três atores ainda esperavam a estreia de uma comédia marcada para a noite da festa. O grupo aceitou os papéis que faltavam.' },
  { id: 'teatro-pano', texto: 'A peça estreou com a casa cheia. A última página nunca existiu: o autor queria ver o que eles fariam.' },
  { id: 'estrada-carta', texto: 'A música chegou a outras cidades pela estrada, e cada uma quer ouvir de perto.' },
  { id: 'estrada-volta', texto: 'O grupo voltou de Outra Margem com uma música que não é dele, e O Silêncio descobriu que leva jeito para plateia.' },
  { id: 'manha-carteiro', texto: 'Acima de tudo, quatro moradores esperavam amanhecer, cada um por um motivo. Ninguém tinha avisado que a festa acabou.' },
  { id: 'manha-janelas', texto: 'O galo cantou, todo mundo cantou junto, e a rua abriu as janelas. É o dia seguinte.' },
  { id: 'dia-convite', texto: 'A cidade quer terminar a festa que ficou pela metade: hoje, à meia-noite, com o Grande Sino.' },
  { id: 'dia-nome', texto: 'A Regente ganhou um nome só dela. As crianças da rua a chamam de Aurora.' },
  { id: 'festa', texto: 'Doze pares de mãos puxaram a corda, e o Grande Sino bateu meia-noite inteiro. Desta vez ninguém ficou para trás.' },
];
