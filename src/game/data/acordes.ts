// Acordes: cada relíquia faz parte de um trio. As três juntas somam um bônus que só aparece quando soam.
import { ACORDE_CONTRADANCA_ACERTO, ACORDE_ESTRADA_DANO, ACORDE_QUERMESSE_OURO, ACORDE_REVIDE_VIDA, ACORDE_RONDA_RECARGA, ACORDE_SERENATA_S, ACORDE_VIGILIA_S } from '../config';
import type { AcordeId, ReliquiaId } from '../types';

export interface AcordeDef {
  id: AcordeId;
  nome: string;
  trio: [ReliquiaId, ReliquiaId, ReliquiaId];
  efeito: string;
  /** O que se lê enquanto ninguém o tocou. */
  pista: string;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Nunca trocar um id: eles vão no save. */
export const ACORDES: AcordeDef[] = [
  { id: 'vigilia', nome: 'Vigília', trio: ['vela', 'brasa', 'ampulheta'], efeito: `O relógio dos chefes começa com ${ACORDE_VIGILIA_S} s a mais.`, pista: 'Uma luz pequena, um calor teimoso e um tempo que se deitou.' },
  { id: 'revide', nome: 'Revide', trio: ['apito', 'fivela', 'concha'], efeito: `Cada golpe de chefe interrompido tira ${pct(ACORDE_REVIDE_VIDA)} da vida dele.`, pista: 'Chame para a briga, devolva o golpe e escute quem tentou antes.' },
  { id: 'ronda', nome: 'Última ronda', trio: ['caderneta', 'terco', 'talabarte'], efeito: `As habilidades voltam ${pct(1 - ACORDE_RONDA_RECARGA)} mais cedo.`, pista: 'O vigia anota, o sineiro conta e o tambor marca o passo.' },
  { id: 'contradanca', nome: 'Contradança', trio: ['baqueta', 'no', 'dado'], efeito: `Acertar o anel causa ${pct(ACORDE_CONTRADANCA_ACERTO - 1)} mais dano.`, pista: 'Errar muito, não soltar nunca e contar com a sorte.' },
  { id: 'serenata', nome: 'Serenata', trio: ['palheta', 'caco', 'bocal'], efeito: `Cada habilidade usada soma ${ACORDE_SERENATA_S} s de dano do grupo.`, pista: 'Três presentes de viagem: um de corda, um de vidro e um de metal.' },
  { id: 'festaMuda', nome: 'Festa muda', trio: ['rolha', 'musica', 'gude'], efeito: 'A Caixa de música toca duas habilidades de cada vez.', pista: 'Ouvidos tapados, corda dada e alguma coisa rolando no chão.' },
  { id: 'quermesse', nome: 'Quermesse', trio: ['vagalume', 'porquinho', 'luva'], efeito: `Monstros comuns pagam ${ACORDE_QUERMESSE_OURO} vezes mais ouro.`, pista: 'Luz no pote, moeda no barro e uma mão leve.' },
  { id: 'peNaEstrada', nome: 'Pé na estrada', trio: ['sapato', 'mala', 'pedra'], efeito: `Abaixo do seu recorde, o grupo bate ${ACORDE_ESTRADA_DANO} vezes mais forte.`, pista: 'Calçar, fechar a mala e afiar a lâmina antes de sair.' },
];

export const ACORDE_POR_ID = Object.fromEntries(ACORDES.map((a) => [a.id, a])) as Record<AcordeId, AcordeDef>;
/** O acorde de que cada relíquia faz parte. */
export const acordeDa = (id: ReliquiaId): AcordeDef => ACORDES.find((a) => a.trio.includes(id))!;
