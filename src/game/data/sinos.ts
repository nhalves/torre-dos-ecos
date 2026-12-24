// O que a Regente diz a cada toque do Grande Sino.
import { ANDAR_PORTAS } from '../config';
import type { GameState } from '../types';

export interface FalaDoSino {
  id: string;
  texto: string;
  /** Uma ocasião: dita uma vez só, na primeira vez que couber. `s` é o grupo no instante do toque. */
  quando?: (s: GameState, agora: number) => boolean;
}

const toques = (s: GameState) => s.estatisticas.prestigios;

/** Ocasiões, da mais rara para a mais comum. Nunca trocar um id: eles vão no save. */
export const SINO_OCASIOES: FalaDoSino[] = [
  { id: 'primeira', texto: 'Pronto, vocês tocaram. Agora desçam. Eu cuido do que ficou.', quando: (s) => toques(s) === 0 },
  { id: 'cem', texto: 'Cem badaladas. Se alguém reclamar do barulho, mandem falar comigo.', quando: (s) => toques(s) === 99 },
  { id: 'cinquenta', texto: 'Cinquenta badaladas. O degrau de baixo já tem o formato do pé de vocês.', quando: (s) => toques(s) === 49 },
  { id: 'dez', texto: 'Dez badaladas. Bruna só conta até quatro e recomeça, então eu anoto.', quando: (s) => toques(s) === 9 },
  { id: 'desafio', texto: 'Com uma regra a mais? A praça não tem dó de vocês.', quando: (s) => s.desafio !== '' },
  { id: 'metal', texto: 'Uma nota a mais. O ferreiro sabia o que estava escrevendo.', quando: (s) => s.metal.refundicoes > 0 },
  { id: 'instrumento', texto: 'O instrumento novo mudou a badalada. Bem pouco. Eu notei.', quando: (s) => Object.values(s.instrumentos.niveis).some((n) => n > 0) },
  { id: 'reflexo', texto: 'Agora são dois pares de pés em cada degrau. Cuidado com a fila.', quando: (s) => s.reflexos.length > 0 },
  { id: 'avesso', texto: 'Ouvi o Sino do outro lado também. Lá ele toca antes de alguém puxar a corda.', quando: (s) => s.andarMax > ANDAR_PORTAS },
  { id: 'curta', texto: 'Já? Mal arrumei as cadeiras.', quando: (s) => toques(s) >= 2 && s.andarMax < 45 },
  { id: 'longa', texto: 'Demoraram tanto que eu comecei a conversar com a escada. Ela range nas horas certas.', quando: (s, agora) => toques(s) >= 2 && agora - s.estatisticas.inicioRun > 12 * 3_600_000 },
  { id: 'longe', texto: 'Nunca tinham subido tanto de uma vez. Parei o que estava fazendo para olhar.', quando: (s) => toques(s) >= 2 && s.andarMax >= s.ecoAnterior.andar + 40 },
];

/** Antes de saberem quem ela é. */
export const SINO_ANTES: FalaDoSino[] = [
  { id: 'antes1', texto: 'De novo do começo. Eu guardo o que ficou aqui em cima.' },
  { id: 'antes2', texto: 'Vocês nunca olham para trás quando o Sino toca.' },
  { id: 'antes3', texto: 'Desçam sossegados. Ninguém aqui em cima vai a lugar nenhum.' },
  { id: 'antes4', texto: 'Subam sem pressa. Eu finjo que é a primeira vez.' },
  { id: 'antes5', texto: 'Cada badalada deixa um pouco de vocês comigo. Já falta prateleira.' },
];

/** Depois do primeiro encontro, com vozes ainda por devolver. */
export const SINO_DEPOIS_DELA: FalaDoSino[] = [
  { id: 'dela1', texto: 'Agora vocês sabem quem fica. Obrigada por tocarem mesmo assim.' },
  { id: 'dela2', texto: 'A torre cresceu enquanto vocês desciam. Ela faz isso, cresce por dentro.' },
  { id: 'dela3', texto: 'Deixei a porta do andar 150 encostada. Não precisam arrombar.' },
  { id: 'dela4', texto: 'Essa badalada veio quase afinada. Quase.' },
  { id: 'dela5', texto: 'As vozes que ainda tenho cantam quando o Sino toca. Fora do tempo, mas cantam.' },
];

/** Depois do final, com a cidade barulhenta de novo. */
export const SINO_DEPOIS_DO_FINAL: FalaDoSino[] = [
  { id: 'final1', texto: 'Agora, quando ele toca, a praça responde. Escutem.' },
  { id: 'final2', texto: 'Mandaram um bolo da praça. Guardei um pedaço no andar 40.' },
  { id: 'final3', texto: 'Desço com vocês até o andar 10. Depois tenho que voltar e varrer.' },
  { id: 'final4', texto: 'Na praça já apostam em quanto tempo vocês voltam. Apostei também.' },
  { id: 'final5', texto: 'Contei os degraus na descida. São mais do que na subida, mas não espalhem.' },
];

/** Depois do minuto, quando o Silêncio já é de casa. */
export const SINO_DEPOIS_DO_MINUTO: FalaDoSino[] = [
  { id: 'minuto1', texto: 'O Silêncio tapou os ouvidos, por educação. No fundo ele gosta.' },
  { id: 'minuto2', texto: 'Toquem antes do jantar. Depois do jantar é a hora dele.' },
  { id: 'minuto3', texto: 'Dormi a noite inteira. Recomendo.' },
  { id: 'minuto4', texto: 'Ele deixou um cartão embaixo do Sino. Está escrito: "Pode tocar".' },
];

export const SINO_FALAS: FalaDoSino[] = [...SINO_ANTES, ...SINO_DEPOIS_DELA, ...SINO_DEPOIS_DO_FINAL, ...SINO_DEPOIS_DO_MINUTO, ...SINO_OCASIOES];
