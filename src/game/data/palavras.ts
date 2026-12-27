import type { NomeIcone } from './icones';
import { ANDAR_CAMARAS, ANDAR_CANJA, ANDAR_INSTRUMENTOS, ANDAR_PORTAS, ANDAR_PRESTIGIO, ANDAR_PROMOCAO, ANDAR_REFUNDIR, ANDAR_RELIQUIAS, ANDARES_DUETO, ANDARES_REFRAO_ESTREIA, EXPEDICAO_ANDAR, INTERVALO_REGENTE } from '../config';
import { MANIAS } from './manias';
import { PROEZAS } from './proezas';
import { IDS_HEROIS } from './herois';

export interface PalavraDef {
  nome: string;
  icone: NomeIcone;
  texto: string;
  /** Recorde em que a palavra aparece no jogo. Antes disso ela não entra na lista. */
  andar: number;
}

/** As palavras que o jogo usa do seu próprio jeito, na ordem em que aparecem. */
export const PALAVRAS: PalavraDef[] = [
  { andar: 1, icone: 'alvo', nome: 'Anel', texto: 'O círculo que fecha sobre o inimigo. Tocar na hora em que ele fecha é um acerto, e bate bem mais forte.' },
  { andar: 1, icone: 'rapido', nome: 'Sequência', texto: 'Acertos no anel, um atrás do outro. Quanto maior, mais forte cada toque. Errar desfaz.' },
  { andar: 1, icone: 'fragmento', nome: 'Fragmentos', texto: 'Vêm de peças desmontadas e de viagens. Servem para melhorar as peças em uso.' },
  { andar: MANIAS[0].de, icone: 'relogio', nome: 'Mania', texto: 'O jeito estranho de alguns monstros. A etiqueta embaixo da vida diz o que fazer, e acertar rende mais ouro.' },
  { andar: PROEZAS[0].andar, icone: 'medalha', nome: 'Proeza', texto: 'Um desafio curto em alguns andares novos. Cumprir dá dano para sempre, e falhar não tira nada.' },
  { andar: ANDAR_CANJA, icone: 'nota', nome: 'Canja', texto: 'Uma frase tocada junto com um herói, na hora em que cada nota chega à corda. Paga ouro e dano, e errar não tira nada.' },
  { andar: ANDARES_REFRAO_ESTREIA[0], icone: 'carta', nome: 'Carta', texto: 'Muda uma regra da subida até o Sino tocar. Duas do mesmo estilo despertam um efeito maior.' },
  { andar: ANDARES_DUETO[0], icone: 'amigos', nome: 'Dueto', texto: 'Dois heróis combinados. Use a habilidade de um e logo depois a do outro para sair um golpe a mais.' },
  { andar: ANDAR_PRESTIGIO, icone: 'eco', nome: 'Ecos', texto: 'O que o Sino devolve quando a subida recomeça. Aumentam dano e ouro para sempre, mesmo depois de gastos.' },
  { andar: ANDAR_PRESTIGIO, icone: 'espadas', nome: 'Velha guarda', texto: 'O grupo da última subida, em azul. Luta ao lado do novo nos primeiros andares e depois se despede.' },
  { andar: ANDAR_PRESTIGIO, icone: 'sino', nome: 'Partitura', texto: 'Onde se gastam os Ecos, na aba Sino. Cada nota escrita é uma melhoria que fica de uma subida para a outra.' },
  { andar: ANDAR_PRESTIGIO, icone: 'tambor', nome: 'Toada', texto: 'O ritmo de uma subida, escolhido depois do Sino. Muda a música e uma regra da luta até o próximo toque.' },
  { andar: EXPEDICAO_ANDAR, icone: 'bussola', nome: 'Lembrança', texto: 'O que um herói pode trazer de uma expedição. Cada um tem duas, e é preciso uma delas para promover.' },
  { andar: ANDAR_RELIQUIAS, icone: 'cofre', nome: 'Relíquia', texto: 'Um objeto que muda uma regra e nunca se perde. O grupo leva três por vez, e as outras esperam na estante.' },
  { andar: ANDAR_CAMARAS, icone: 'chave', nome: 'Câmara', texto: 'Uma luta à parte, que gasta uma chave quando você vence e sempre dá uma peça.' },
  { andar: ANDAR_PROMOCAO, icone: 'coroa', nome: 'Classe', texto: 'O caminho que um herói promovido escolhe. São dois por herói, e dá para trocar uma vez por subida.' },
  { andar: ANDAR_REFUNDIR, icone: 'bronze', nome: 'Bronze', texto: 'O que os Ecos viram quando o Sino é refundido. Compra melhorias que a partitura não alcança.' },
  { andar: ANDAR_PORTAS + 1, icone: 'escada', nome: 'Encruzilhada', texto: 'Duas portas, e o grupo entra em uma. A regra dela vale até a próxima encruzilhada.' },
  { andar: ANDAR_INSTRUMENTOS, icone: 'nota', nome: 'Afinação', texto: 'A força de um instrumento. Sobe um ponto cada vez que o guardião dele é vencido.' },
  { andar: ANDAR_INSTRUMENTOS + INTERVALO_REGENTE * (IDS_HEROIS.length - 1) + 1, icone: 'pergaminho', nome: 'Pauta', texto: 'A folha com os oito compassos da sua música. Uma pausa nela deixa a frase seguinte mais forte.' },
];

/** Só as que já apareceram: a lista não conta o que vem pela frente. */
export const palavrasConhecidas = (recorde: number): PalavraDef[] => PALAVRAS.filter((p) => p.andar <= recorde);
