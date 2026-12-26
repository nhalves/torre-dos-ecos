// O que o grupo faz sozinho quando a pessoa liga: vestir o melhor e gastar o ouro. Os dois começam desligados.
import { comprarUnidades, unidadesQueCabem } from './acampamento';
import { GASTAR_COMPRAS_POR_VEZ, GASTAR_FRACAO } from './config';
import { equiparMelhores } from './equipar';
import { comprarNiveis, niveisQueCabem } from './herois';
import { melhorCompra } from './sugestao';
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
    if (sug.tipo === 'construcao') s = comprarUnidades(s, sug.id, Math.max(sug.quantidade, unidadesQueCabem(s, sug.id, parte)));
    else if (s.herois[sug.id].nivel > 0) s = comprarNiveis(s, sug.id, Math.max(sug.quantidade, niveisQueCabem(s, sug.id, parte)));
    else {
      s = comprarNiveis(s, sug.id, 1);
      if (s !== antes) eventos.push({ tipo: 'recrutou', id: sug.id });
    }
    if (s === antes) break;
  }
  return s;
}

/** Uma vez por segundo de jogo. Devolve o mesmo estado se nada estiver ligado ou nada mudar. */
export function agirSozinho(estado: GameState, eventos: EventoJogo[]): GameState {
  const c = estado.configuracoes;
  let s = estado;
  if (c.equiparSozinho && !s.tentativa) s = equiparMelhores(s);
  if (c.gastarSozinho && gastarLiberado(s)) s = gastarOuro(s, eventos);
  return s;
}
