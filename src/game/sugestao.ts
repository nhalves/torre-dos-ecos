// O botão dourado: a compra que mais ajuda agora, sempre com um ganho que se nota.
import { calcularOuroPorSegundo, comprarConstrucao, construcaoRevelada, ofertaConstrucao } from './acampamento';
import { ANDAR_PRESTIGIO, NIVEL_HABILIDADE, TEMPO_ENTRE_MONSTROS_S } from './config';
import { vilaParada } from './condicoes';
import { esperandoChefe } from './combate';
import { CONSTRUCOES } from './data/construcoes';
import { HEROIS } from './data/herois';
import { foraDoDesafio } from './desafios';
import { calcularDPS, comprarNiveis, custoDeNiveis, danoHeroi, lutando, multDanoGlobal, niveisQueCabem, ofertaHeroi, ofertaHeroiAteMarco } from './herois';
import { semHabilidades } from './habilidades';
import { hpMonstro, ouroInimigo } from './monstros';
import type { ConstrucaoId, GameState, HeroiId } from './types';

export type Sugestao = ({ tipo: 'heroi'; id: HeroiId; ateMarco?: boolean; aprende?: boolean } | { tipo: 'construcao'; id: ConstrucaoId }) & {
  quantidade: number;
  custo: number;
  podeComprar: boolean;
};

/** Dano vale mais que o ouro que rende, porque também faz subir de andar. */
const PESO_DANO = 0.5;
/** Compras de troco (abaixo desta fração do ouro) contam como se custassem isso: com o bolso cheio, vale o ganho maior. */
const TROCO = 0.02;
/** Todo herói chega pelo menos a este nível quando isso custa só esta fração do ouro. */
const NIVEL_EM_DIA = 50;
const TROCO_ATRASADO = 0.01;
/** Cada compra de níveis soma pelo menos este tanto ao herói: um nível no meio de duzentos ninguém nota. */
const PASSO_NOTAVEL = 0.05;
const PASSO_MAX = 25; // mais que isto de uma vez custa várias vezes o primeiro nível do passo
/** Quanto pesam os bônus que não dão ouro nem dano direto. */
const VALOR_CONFORTO: Partial<Record<ConstrucaoId, number>> = { mina: 0.03, biblioteca: 0.04 };
/** Juntar para uma compra melhor vale a pena até aqui; e cada tanto de espera pesa como outro preço. */
const ESPERA_MAX_S = 60;
const ESPERA_PESA_S = 25;
/** Antes do primeiro Sino o botão não fica apagado por muito tempo. */
const ESPERA_MAX_ESTREIA_S = 12;
/** E, com o ouro subindo, não troca de alvo para algo cada vez mais caro: nada acima disto em segundos de renda. */
const CUSTO_MAX_ESTREIA_S = 20;
/** Aprender a habilidade vale mais do que o dano dos dez níveis diz. */
const VALOR_HABILIDADE = 0.25;

/** Ouro por segundo que o grupo faz lutando neste andar, com esse dano. */
function rendaDaLuta(s: GameState, dps: number): number {
  return dps > 0 ? ouroInimigo(s, s.andarAtual, false) / (hpMonstro(s.andarAtual) / dps + TEMPO_ENTRE_MONSTROS_S) : 0;
}

/** Tudo o que entra por segundo: a luta e a Fogueira. */
export const ouroPorSegundoTotal = (s: GameState): number => rendaDaLuta(s, calcularDPS(s)) + calcularOuroPorSegundo(s);

/** Faz a compra sugerida, inteira. Sem ouro para ela, devolve o mesmo estado. */
export function comprarSugestao(s: GameState, sug: Sugestao): GameState {
  return sug.tipo === 'construcao' ? comprarConstrucao(s, sug.id) : comprarNiveis(s, sug.id, sug.quantidade);
}

const comMais = (s: GameState, sug: Sugestao): GameState =>
  sug.tipo === 'heroi'
    ? { ...s, herois: { ...s.herois, [sug.id]: { ...s.herois[sug.id], nivel: s.herois[sug.id].nivel + sug.quantidade } } }
    : { ...s, construcoes: { ...s.construcoes, [sug.id]: s.construcoes[sug.id] + 1 } };

/** Quanto a compra soma ao dano do grupo (0,2 = 20%). */
export function ganhoDeDano(s: GameState, sug: Sugestao): number {
  const antes = calcularDPS(s);
  const depois = calcularDPS(comMais(s, sug));
  return antes > 0 && depois > antes ? depois / antes - 1 : 0;
}

/** Quanto a compra soma ao ouro por segundo. */
export function ganhoDeOuro(s: GameState, sug: Sugestao): number {
  return Math.max(0, ouroPorSegundoTotal(comMais(s, sug)) - ouroPorSegundoTotal(s));
}

/** Quem ficou para trás enquanto o ouro de um herói crescia: por um troco do bolso, chega ao próximo dobro de dano e aprende a habilidade. */
function heroiAtrasado(s: GameState): Sugestao | null {
  for (const h of HEROIS) {
    const { nivel } = s.herois[h.id];
    if (nivel === 0 || nivel >= NIVEL_EM_DIA || foraDoDesafio(s, h.id)) continue;
    const marco = ofertaHeroiAteMarco(s, h.id);
    if (marco?.podeComprar && marco.custo <= s.ouro * TROCO_ATRASADO) return { tipo: 'heroi', id: h.id, ateMarco: true, ...marco };
  }
  return null;
}

/**
 * A compra que mais ajuda pelo que custa. Pode não caber ainda: se juntar uns segundos rende bem mais, vale juntar.
 * Quem perdeu de um chefe só ouve falar de dano, quem viaja longe da luta não entra, e herói novo que cabe no bolso vem antes de tudo.
 */
export function melhorCompra(s: GameState): Sugestao | null {
  const dps = calcularDPS(s);
  const renda = rendaDaLuta(s, dps) + calcularOuroPorSegundo(s);
  const soDano = esperandoChefe(s) && s.combate.voltaDano > 0;
  const estreia = s.estatisticas.andarMaxHistorico <= ANDAR_PRESTIGIO;
  const esperaMax = estreia ? ESPERA_MAX_ESTREIA_S : ESPERA_MAX_S;
  const alguemLuta = HEROIS.some((h) => lutando(s, h.id));
  let melhor: { nota: number; sug: Sugestao } | null = null;
  let perto: { nota: number; sug: Sugestao } | null = null;

  const avaliar = (sug: Sugestao, extra = 0) => {
    const depois = comMais(s, sug);
    const dpsDepois = calcularDPS(depois);
    const dano = Math.log(Math.max(1e-300, dpsDepois) / Math.max(1e-300, dps));
    const ouro = Math.log(Math.max(1e-300, rendaDaLuta(depois, dpsDepois) + calcularOuroPorSegundo(depois)) / Math.max(1e-300, renda));
    const valor = (soDano ? dano : dano * PESO_DANO + ouro) + extra;
    if (!(valor > 1e-9)) return;
    const espera = sug.podeComprar ? 0 : (sug.custo - s.ouro) / Math.max(1e-9, renda);
    const nota = (Math.max(sug.custo, s.ouro * TROCO) / valor) * (1 + espera / ESPERA_PESA_S);
    const aoAlcance = sug.podeComprar || (espera <= esperaMax && (!estreia || sug.custo <= renda * CUSTO_MAX_ESTREIA_S));
    if (aoAlcance && (!melhor || nota < melhor.nota)) melhor = { nota, sug };
    if (!perto || nota < perto.nota) perto = { nota, sug };
  };

  const atrasado = soDano ? null : heroiAtrasado(s);
  if (atrasado) return atrasado;
  for (const h of HEROIS) {
    if (foraDoDesafio(s, h.id)) continue;
    const { nivel } = s.herois[h.id];
    if (nivel === 0) {
      const novo: Sugestao = { tipo: 'heroi', id: h.id, ...ofertaHeroi(s, h.id, 1) };
      if (novo.podeComprar) return novo;
      avaliar(novo, 0.2);
      break; // só o próximo a recrutar aparece no jogo
    }
    if (alguemLuta && !lutando(s, h.id)) continue;
    if (nivel < NIVEL_HABILIDADE && !semHabilidades(s)) {
      const faltam = NIVEL_HABILIDADE - nivel;
      const preco = custoDeNiveis(s, h.id, faltam);
      avaliar({ tipo: 'heroi', id: h.id, aprende: true, quantidade: faltam, custo: preco, podeComprar: preco <= s.ouro }, VALOR_HABILIDADE);
    }
    const marco = ofertaHeroiAteMarco(s, h.id);
    const passo = Math.max(1, Math.min(marco?.quantidade ?? Infinity, PASSO_MAX, Math.ceil(nivel * PASSO_NOTAVEL)));
    const custo = custoDeNiveis(s, h.id, passo);
    avaliar({ tipo: 'heroi', id: h.id, quantidade: passo, custo, podeComprar: custo <= s.ouro });
    // o passo inteiro demoraria demais: vale o pedaço que já cabe ou que cabe logo
    if (custo > s.ouro + renda * esperaMax)
      for (const bolso of [s.ouro, s.ouro + renda * esperaMax]) {
        const cabem = niveisQueCabem(s, h.id, bolso);
        if (!(cabem > 0 && cabem < passo)) continue;
        const parte = custoDeNiveis(s, h.id, cabem);
        avaliar({ tipo: 'heroi', id: h.id, quantidade: cabem, custo: parte, podeComprar: parte <= s.ouro });
      }
    // dobrar o dano pode valer mais que o próximo passo de outro
    if (marco && marco.quantidade > passo) avaliar({ tipo: 'heroi', id: h.id, ateMarco: true, ...marco });
  }
  if (!vilaParada(s))
    for (const c of CONSTRUCOES) {
      if (!construcaoRevelada(s, c.id)) continue;
      const o = ofertaConstrucao(s, c.id);
      if (o.quantidade > 0) avaliar({ tipo: 'construcao', id: c.id, ...o }, soDano ? 0 : (VALOR_CONFORTO[c.id] ?? 0));
    }
  return ((melhor ?? perto) as { sug: Sugestao } | null)?.sug ?? null;
}

/** O que um herói soma ao grupo, contando o que ele faz pelos outros (0,15 = 15%). */
export function parteDoHeroi(s: GameState, id: HeroiId): number {
  const total = calcularDPS(s);
  if (!(total > 0) || !lutando(s, id)) return 0;
  return Math.min(1, (danoHeroi(s, id) * multDanoGlobal(s)) / total);
}
