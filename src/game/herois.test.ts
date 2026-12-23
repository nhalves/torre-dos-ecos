import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { calcularDPS, comprarNiveisHeroi, custoNivelHeroi, danoHeroi, danoToque, multDanoGlobal, ofertaHeroi, tempoChefe } from './herois';

describe('heróis', () => {
  it('Bruna começa no nível 1 com 5 de dano', () => {
    const s = criarEstadoInicial(0);
    expect(danoHeroi(s, 'bruna')).toBe(5);
    expect(calcularDPS(s)).toBe(5);
    expect(custoNivelHeroi('bruna', 1)).toBeCloseTo(10.7);
  });
  it('marcos dobram o dano', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 24;
    expect(danoHeroi(s, 'bruna')).toBe(120);
    s.herois.bruna.nivel = 25;
    expect(danoHeroi(s, 'bruna')).toBe(250);
    s.herois.bruna.nivel = 150; // 25, 50, 100, 125 e 150
    expect(danoHeroi(s, 'bruna')).toBe(5 * 150 * 32);
  });
  it('recrutar custa o preço de recrutamento e compra só 1 nível', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 10_000;
    const o = ofertaHeroi(s, 'ravi', 'max');
    expect(o.quantidade).toBe(1);
    expect(o.custo).toBe(250);
    const s2 = comprarNiveisHeroi(s, 'ravi', 'max');
    expect(s2.herois.ravi.nivel).toBe(1);
    expect(s2.ouro).toBe(9_750);
  });
  it('passivas: Ravi crítico, Tomé dano, Lúcia chefes, Ícaro tempo', () => {
    const s = criarEstadoInicial(0);
    s.herois.ravi.nivel = 1;
    // (5 + 22) × (1 + 0,05 × 2)
    expect(calcularDPS(s)).toBeCloseTo(27 * 1.1);
    s.herois.tome.nivel = 1;
    expect(multDanoGlobal(s)).toBeCloseTo(1.15);
    s.herois.lucia.nivel = 1;
    expect(calcularDPS(s, true) / calcularDPS(s)).toBeCloseTo(1.25);
    expect(tempoChefe(s)).toBe(30);
    s.herois.icaro.nivel = 1;
    expect(tempoChefe(s)).toBe(35);
  });
  it('toque causa 1 + 5% do DPS', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 20; // 100 dps
    expect(danoToque(s)).toBeCloseTo(6);
  });
  it('ecos, fúria e conquistas multiplicam o dano', () => {
    const s = criarEstadoInicial(0);
    s.ecos = 2;
    s.arvoreEcos.furia = 1;
    s.conquistas = ['a', 'b'];
    expect(multDanoGlobal(s)).toBeCloseTo(1.05 ** 2 * 1.25 * 1.02);
  });
  it('DPS nunca é NaN ou infinito', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 1e308;
    s.ecos = 1e308;
    expect(Number.isFinite(calcularDPS(s))).toBe(true);
    expect(calcularDPS(s)).toBeGreaterThanOrEqual(0);
  });
});
