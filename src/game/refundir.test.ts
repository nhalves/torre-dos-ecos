import { describe, expect, it } from 'vitest';
import { ANDAR_REFUNDIR, BONUS_ECOS_BRONZE, BONUS_LIGA, MEMORIA_BONUS_BRONZE, REFROES_POR_SUBIDA } from './config';
import { COLECOES } from './data/memorias';
import { DUETOS } from './data/duetos';
import { VOZES } from './data/regente';
import { alternarDueto, vagasDeDueto } from './duetos';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import { bronzeAoRefundir, comprarMetal, custoMetal, podeComprarMetal, proximoAndarComMaisBronze } from './metal';
import { comprarNo, solosAtivos, travaDoNo } from './partitura';
import { ecosAoPrestigiar, prestigiar } from './prestigio';
import { andaresDosRefroes } from './refroes';
import { podeRefundir, refundir } from './refundir';
import { desserializar, serializar } from './save';
import type { GameState, Item } from './types';

const arma: Item = { id: 'a', nome: 'Espada', slot: 'arma', raridade: 'lendario', andar: 300, melhoria: 5, novo: false };

/** Depois do final, no andar pedido. */
function veterano(andar = 300): GameState {
  const s = criarEstadoInicial(0);
  s.vozes = VOZES.length;
  s.andarAtual = s.andarMax = s.metal.recorde = s.estatisticas.andarMaxHistorico = andar;
  s.estatisticas.prestigios = 12;
  s.refroes.estreia = false;
  s.ecos = 400;
  s.arvoreEcos.furia = 5;
  s.arvoreEcos.salto = 6;
  s.arvoreEcos.pulso = 5;
  s.arvoreEcos.notaCheia = 1;
  s.ecoAnterior = { dps: 1e30, andar: 290, herois: ['bruna'] };
  s.herois.bruna.equip.arma = { ...arma };
  s.classes.caminho.bruna = 'capita';
  s.memorias = ['porao1'];
  s.fragmentos = 900;
  return s;
}

describe('refundir o Sino', () => {
  it('só depois do final e do andar 250 desta volta', () => {
    expect(podeRefundir(veterano())).toBe(true);
    const cedo = veterano(ANDAR_REFUNDIR - 1);
    expect(podeRefundir(cedo)).toBe(false);
    expect(refundir(cedo)).toBe(cedo);
    const semFinal = veterano();
    semFinal.vozes = VOZES.length - 1;
    expect(podeRefundir(semFinal)).toBe(false);
  });

  it('leva Ecos, partitura e o eco do grupo; deixa o resto', () => {
    const s = refundir(veterano(), 0);
    expect(s).toMatchObject({ ecos: 0, andarAtual: 1, andarMax: 1, ecoAnterior: { dps: 0 }, memorias: ['porao1'], vozes: VOZES.length });
    expect(Object.values(s.arvoreEcos).every((n) => n === 0)).toBe(true);
    expect(s.metal).toMatchObject({ bronze: 10, total: 10, refundicoes: 1, recorde: 1 });
    expect(s.herois.bruna).toMatchObject({ nivel: 1, equip: { arma: { id: 'a' } } });
    expect(s.classes.caminho.bruna).toBe('capita');
    expect(s.fragmentos).toBe(900);
    expect(s.estatisticas).toMatchObject({ andarMaxHistorico: 300, prestigios: 12 });
    // os refrões voltam a chegar cedo, sem esperar o recorde de sempre
    expect(andaresDosRefroes(s)[0]).toBeLessThan(10);
  });

  it('o recorde da volta sobe com a subida e rende mais Bronze', () => {
    const s = veterano(308);
    expect(bronzeAoRefundir(s)).toBe(10);
    expect(proximoAndarComMaisBronze(s)).toBe(310);
    s.memorias.push(...COLECOES[7].memorias.map((m) => m.id));
    expect(bronzeAoRefundir(s)).toBe(10 + MEMORIA_BONUS_BRONZE);
  });

  it('Bronze ganho aumenta os Ecos, mesmo depois de gasto', () => {
    let s = refundir(veterano(), 0);
    s.andarMax = 200;
    const base = ecosAoPrestigiar({ ...s, metal: { ...s.metal, total: 0 } });
    expect(ecosAoPrestigiar(s)).toBe(Math.floor(base * (1 + BONUS_ECOS_BRONZE * 10)));
    s = comprarMetal(s, 'dueto');
    expect(s.metal.bronze).toBe(5);
    expect(ecosAoPrestigiar(s)).toBe(Math.floor(base * (1 + BONUS_ECOS_BRONZE * 10)));
  });

  it('cada compra muda a sua regra', () => {
    let s = refundir(veterano(), 0);
    s.metal.bronze = 100;
    expect(andaresDosRefroes(s)).toHaveLength(REFROES_POR_SUBIDA);
    s = comprarMetal(s, 'refrao');
    expect(andaresDosRefroes(s)).toHaveLength(REFROES_POR_SUBIDA + 1);
    expect(podeComprarMetal(s, 'refrao')).toBe(false);

    s = comprarMetal(s, 'dueto');
    expect(vagasDeDueto(s)).toBe(3);
    for (const d of ['roda', 'missa', 'porta'] as const) s = alternarDueto(s, d);
    expect(s.duetos).toHaveLength(3);
    const lido = desserializar(serializar(s), 0);
    expect(lido.ok && lido.estado.duetos.length).toBe(3);
    expect(DUETOS).toHaveLength(6);

    s.ecos = 1e6;
    s.arvoreEcos.pulso = s.arvoreEcos.paciencia = s.arvoreEcos.sorte = 5;
    s.arvoreEcos.sonho = 3;
    s = comprarNo(s, 'notaCheia');
    expect(travaDoNo(s, 'ronda')).toEqual({ tipo: 'outroSolo', ids: ['notaCheia'] });
    s = comprarNo(comprarMetal(s, 'solos'), 'ronda');
    expect(solosAtivos(s)).toEqual(['notaCheia', 'ronda']);
    expect(travaDoNo(s, 'caravana')).toMatchObject({ tipo: 'outroSolo' });

    const dps = calcularDPS(s);
    const custo = custoMetal(s, 'liga');
    s = comprarMetal(s, 'liga');
    expect(calcularDPS(s) / dps).toBeCloseTo(1 + BONUS_LIGA);
    expect(custoMetal(s, 'liga')).toBe(custo + 1);
  });

  it('tocar o Sino depois não mexe no Bronze nem no recorde da volta', () => {
    const s = refundir(veterano(), 0);
    s.andarAtual = s.andarMax = s.metal.recorde = 120;
    const t = prestigiar(s, 0);
    expect(t.metal).toEqual(s.metal);
    expect(t.refroes.recorde).toBe(120);
  });
});
