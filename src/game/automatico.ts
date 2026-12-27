// O que o grupo faz sozinho quando a pessoa liga: vestir o melhor, fundir o que está parado e gastar o ouro.
import { GASTAR_COMPRAS_POR_VEZ, GASTAR_FRACAO } from './config';
import { fundirBarato } from './bancada';
import { equiparMelhores } from './equipar';
import { comprarNiveis, niveisQueCabem } from './herois';
import { comprarSugestao, melhorCompra } from './sugestao';
import type { EventoJogo, GameState } from './types';

/** Gastar sozinho é o prêmio do primeiro Sino. Na torre da semana, vale o que a pessoa já tem. */
export const gastarLiberado = (s: GameState): boolean => s.estatisticas.prestigios > 0 || s.metal.refundicoes > 0 || s.tentativa !== null;

/** Faz as compras que o botão "Melhor compra" sugere, sem guardar ouro. */
export function gastarOuro(estado: GameState, eventos: EventoJogo[] = []): GameState {
  let s = estado;
  for (let i = 0; i < GASTAR_COMPRAS_POR_VEZ; i++) {
    const sug = melhorCompra(s);
    if (!sug?.podeComprar) break;
    const antes = s;
    // com muito ouro, vários de uma vez: de um em um ele nunca acabaria
    const parte = s.ouro * GASTAR_FRACAO;
    if (sug.tipo === 'heroi' && s.herois[sug.id].nivel > 0) s = comprarNiveis(s, sug.id, Math.max(sug.quantidade, niveisQueCabem(s, sug.id, parte)));
    else s = comprarSugestao(s, sug);
    if (s === antes) break;
    if (sug.tipo === 'heroi' && antes.herois[sug.id].nivel === 0) eventos.push({ tipo: 'recrutou', id: sug.id });
  }
  return s;
}

/** Uma vez por segundo de jogo. Devolve o mesmo estado se nada estiver ligado ou nada mudar. */
export function agirSozinho(estado: GameState, eventos: EventoJogo[]): GameState {
  const c = estado.configuracoes;
  let s = estado;
  if (c.equiparSozinho && !s.tentativa) s = equiparMelhores(s);
  if (c.fundirSozinho) s = fundirBarato(s, eventos);
  if (c.gastarSozinho && gastarLiberado(s)) s = gastarOuro(s, eventos);
  return s;
}
