// A Vila: seis construções. São poucos níveis, cada um bem mais caro que o anterior, e cada um muda alguma coisa que se nota na torre.
import { EXPOENTE_CUSTO_VILA, FOGUEIRA_MINIMO, FOGUEIRA_MONSTROS_S, FRACAO_REVELAR_CONSTRUCAO, NIVEL_VILA_MAX, OURO_MAXIMO } from './config';
import { vilaParada } from './condicoes';
import { CONSTRUCAO_POR_ID } from './data/construcoes';
import type { Oferta } from './custos';
import { clonarEstado } from './estado';
import { valorComFolga } from './folga';
import { ehAndarChefe, ouroInimigo } from './monstros';
import type { ConstrucaoId, GameState } from './types';

export function marcosAtingidos(quantidade: number, marcos: number[]): number {
  return marcos.filter((m) => quantidade >= m).length;
}

export function proximoMarco(quantidade: number, marcos: number[]): number | null {
  return marcos.find((m) => quantidade < m) ?? null;
}

/** Custo do nível seguinte a `nivel`. */
export function custoConstrucao(id: ConstrucaoId, nivel: number): number {
  return valorComFolga(CONSTRUCAO_POR_ID[id].custoBase, 10 ** (EXPOENTE_CUSTO_VILA * nivel * (nivel + 1)));
}

/** Ouro por segundo da Fogueira: uma parte do que paga um monstro do andar mais alto da subida. */
export function calcularOuroPorSegundo(s: GameState): number {
  const nivel = s.construcoes.fogueira;
  if (!(nivel > 0)) return 0;
  const andar = ehAndarChefe(s.andarMax) ? Math.max(1, s.andarMax - 1) : s.andarMax;
  const r = nivel * Math.max(FOGUEIRA_MINIMO, ouroInimigo(s, andar, false) * FOGUEIRA_MONSTROS_S);
  return r > 0 ? Math.min(OURO_MAXIMO, r) : 0;
}

/** O próximo nível de uma construção. */
export function ofertaConstrucao(s: GameState, id: ConstrucaoId): Oferta {
  const nivel = s.construcoes[id];
  if (nivel >= NIVEL_VILA_MAX) return { quantidade: 0, custo: 0, podeComprar: false };
  const custo = custoConstrucao(id, nivel);
  return { quantidade: 1, custo, podeComprar: custo <= s.ouro && !vilaParada(s) };
}

/** Construção aparece como "?" até o jogador ter metade do custo (ou já ter comprado alguma vez). */
export function construcaoRevelada(s: GameState, id: ConstrucaoId): boolean {
  if (s.construcoes[id] > 0 || s.estatisticas.construcoesCompradas[id] > 0) return true;
  return s.ouro >= custoConstrucao(id, 0) * FRACAO_REVELAR_CONSTRUCAO;
}

export function comprarConstrucao(estado: GameState, id: ConstrucaoId): GameState {
  const o = ofertaConstrucao(estado, id);
  if (!o.podeComprar) return estado;
  const s = clonarEstado(estado);
  s.ouro = Math.max(0, s.ouro - o.custo);
  s.construcoes[id]++;
  s.estatisticas.construcoesCompradas[id]++;
  return s;
}
