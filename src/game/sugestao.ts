import { construcaoRevelada, ofertaConstrucao, producaoBase } from './acampamento';
import { TEMPO_ENTRE_MONSTROS_S } from './config';
import { CONSTRUCOES } from './data/construcoes';
import { HEROIS } from './data/herois';
import { calcularDPS, ofertaHeroi } from './herois';
import { hpMonstro, ouroInimigo } from './monstros';
import { multOuroGlobal } from './multiplicadores';
import type { ConstrucaoId, GameState, HeroiId, ModoCompra } from './types';

export type Sugestao = ({ tipo: 'heroi'; id: HeroiId } | { tipo: 'construcao'; id: ConstrucaoId }) & {
  quantidade: number;
  custo: number;
  podeComprar: boolean;
};

/** Um nível de herói vale mais que o ouro que rende, porque também faz subir de andar. */
const PESO_DANO = 1.5;
/** Compras de troco (abaixo desta fração do ouro) contam como se custassem isso: com o bolso cheio, vale o ganho maior. */
const TROCO = 0.02;

/**
 * Compra que se paga mais rápido. Prefere o que cabe no bolso agora; se nada couber,
 * devolve a mais próxima de caber (para mostrar quanto falta).
 */
export function melhorCompra(s: GameState, modo: ModoCompra = 1): Sugestao | null {
  const dps = calcularDPS(s);
  const renda = dps > 0 ? ouroInimigo(s, s.andarAtual, false) / (hpMonstro(s.andarAtual) / dps + TEMPO_ENTRE_MONSTROS_S) : 0;
  let melhor: { nota: number; s: Sugestao } | null = null;
  let maisPerto: Sugestao | null = null;

  const avaliar = (sug: Sugestao, custoUnitario: number, ganho: number) => {
    if (!sug.podeComprar) {
      if (!maisPerto || sug.custo < maisPerto.custo) maisPerto = sug;
      return;
    }
    const nota = Math.max(custoUnitario, s.ouro * TROCO) / Math.max(1e-9, ganho);
    if (!melhor || nota < melhor.nota) melhor = { nota, s: sug };
  };

  let viuRecruta = false;
  for (const h of HEROIS) {
    const heroi = s.herois[h.id];
    if (heroi.nivel === 0) {
      if (viuRecruta) continue; // só o próximo a recrutar aparece no jogo
      viuRecruta = true;
    }
    const comMais: GameState = { ...s, herois: { ...s.herois, [h.id]: { ...heroi, nivel: heroi.nivel + 1 } } };
    const ganhoRelativo = dps > 0 ? (calcularDPS(comMais) - dps) / dps : 1;
    const o = ofertaHeroi(s, h.id, modo);
    avaliar({ tipo: 'heroi', id: h.id, ...o }, ofertaHeroi(s, h.id, 1).custo, renda * ganhoRelativo * PESO_DANO);
  }
  for (const c of CONSTRUCOES) {
    if (!construcaoRevelada(s, c.id)) continue;
    const q = s.construcoes[c.id];
    const ganho = (producaoBase(c.id, q + 1) - producaoBase(c.id, q)) * multOuroGlobal(s);
    const o = ofertaConstrucao(s, c.id, modo);
    avaliar({ tipo: 'construcao', id: c.id, ...o }, ofertaConstrucao(s, c.id, 1).custo, ganho);
  }
  return (melhor as { s: Sugestao } | null)?.s ?? maisPerto;
}
