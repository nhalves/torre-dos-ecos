import { construcaoRevelada, ofertaAteMarco, ofertaConstrucao, producaoBase } from './acampamento';
import { TEMPO_ENTRE_MONSTROS_S } from './config';
import { vilaParada } from './condicoes';
import { CONSTRUCOES } from './data/construcoes';
import { HEROIS } from './data/herois';
import { foraDoDesafio } from './desafios';
import { calcularDPS, ofertaHeroi, ofertaHeroiAteMarco } from './herois';
import { hpMonstro, multOuroMonstro, ouroInimigo } from './monstros';
import { multOuroGlobal } from './multiplicadores';
import type { ConstrucaoId, GameState, HeroiId, ModoCompra } from './types';

export type Sugestao = ({ tipo: 'heroi'; id: HeroiId; ateMarco?: boolean } | { tipo: 'construcao'; id: ConstrucaoId; ateMarco?: boolean }) & {
  quantidade: number;
  custo: number;
  podeComprar: boolean;
};

/** Um nível de herói vale mais que o ouro que rende, porque também faz subir de andar. */
const PESO_DANO = 1.5;
/** Compras de troco (abaixo desta fração do ouro) contam como se custassem isso: com o bolso cheio, vale o ganho maior. */
const TROCO = 0.02;
/** Quanto pesam os bônus que não dão ouro nem dano direto (viagens, fragmentos, ouro de quando se está fora). */
const PESO_CONFORTO = 0.02;

/** Quanto vale, em ouro por segundo, a construção chegar a `quantidade` só pelo que ela faz pelo grupo. */
function valorDoMarco(s: GameState, id: ConstrucaoId, quantidade: number, renda: number): number {
  const depois: GameState = { ...s, construcoes: { ...s.construcoes, [id]: quantidade } };
  if (id === 'mercado') return renda * (multOuroMonstro(depois) / multOuroMonstro(s) - 1);
  if (id === 'ferraria') {
    const ouro = multOuroMonstro(depois) / multOuroMonstro(s) - 1;
    const dano = calcularDPS(depois) / Math.max(1e-300, calcularDPS(s)) - 1;
    return renda * (ouro + dano * PESO_DANO);
  }
  return renda * PESO_CONFORTO;
}

/** O que a compra sugerida soma: dano por segundo para heróis, ouro por segundo para construções. */
export function ganhoDaCompra(s: GameState, sug: Sugestao): number {
  if (sug.tipo === 'construcao') {
    const q = s.construcoes[sug.id];
    return Math.max(0, (producaoBase(sug.id, q + sug.quantidade) - producaoBase(sug.id, q)) * multOuroGlobal(s));
  }
  const heroi = s.herois[sug.id];
  const depois: GameState = { ...s, herois: { ...s.herois, [sug.id]: { ...heroi, nivel: heroi.nivel + sug.quantidade } } };
  return Math.max(0, calcularDPS(depois) - calcularDPS(s));
}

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
    if (foraDoDesafio(s, h.id)) continue;
    const heroi = s.herois[h.id];
    if (heroi.nivel === 0) {
      if (viuRecruta) continue; // só o próximo a recrutar aparece no jogo
      viuRecruta = true;
    }
    const ganhoCom = (nivel: number): number => {
      const depois: GameState = { ...s, herois: { ...s.herois, [h.id]: { ...heroi, nivel } } };
      return renda * (dps > 0 ? (calcularDPS(depois) - dps) / dps : 1) * PESO_DANO;
    };
    const o = ofertaHeroi(s, h.id, modo);
    avaliar({ tipo: 'heroi', id: h.id, ...o }, ofertaHeroi(s, h.id, 1).custo, ganhoCom(heroi.nivel + 1));
    // dobrar o dano pode valer mais que o próximo nível de outro: se o ouro já paga, compara também ir direto até o marco
    const m = ofertaHeroiAteMarco(s, h.id);
    if (!m?.podeComprar) continue;
    // quem compra de 10 em 10 ou no máximo pode já passar do marco
    avaliar(m.quantidade > o.quantidade ? { tipo: 'heroi', id: h.id, ateMarco: true, ...m } : { tipo: 'heroi', id: h.id, ...o }, m.custo, ganhoCom(heroi.nivel + m.quantidade));
  }
  for (const c of CONSTRUCOES) {
    if (vilaParada(s)) break;
    if (!construcaoRevelada(s, c.id)) continue;
    const q = s.construcoes[c.id];
    const ganho = (producaoBase(c.id, q + 1) - producaoBase(c.id, q)) * multOuroGlobal(s);
    const o = ofertaConstrucao(s, c.id, modo);
    avaliar({ tipo: 'construcao', id: c.id, ...o }, ofertaConstrucao(s, c.id, 1).custo, ganho);
    // se o ouro já paga o próximo marco, compara também ir direto até ele
    const m = ofertaAteMarco(s, c.id);
    if (!m?.podeComprar) continue;
    const marco = q + m.quantidade;
    const ganhoMarco = (producaoBase(c.id, marco) - producaoBase(c.id, q)) * multOuroGlobal(s) + valorDoMarco(s, c.id, marco, renda);
    avaliar({ tipo: 'construcao', id: c.id, ateMarco: true, ...m }, m.custo, ganhoMarco);
  }
  return (melhor as { s: Sugestao } | null)?.s ?? maisPerto;
}
