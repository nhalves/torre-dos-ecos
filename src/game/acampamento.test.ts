import { describe, expect, it } from 'vitest';
import { calcularOuroPorSegundo, comprarConstrucao, construcaoRevelada, custoConstrucao, ofertaConstrucao, producaoBase } from './acampamento';
import { custoN, maxCompravel, oferta } from './custos';
import { criarEstadoInicial } from './estado';
import { tick } from './tick';

describe('custos geométricos', () => {
  it('soma fechada bate com a soma item a item', () => {
    let soma = 0;
    for (let i = 0; i < 10; i++) soma += 15 * 1.15 ** (3 + i);
    expect(custoN(15, 1.15, 3, 10)).toBeCloseTo(soma, 6);
    expect(custoN(15, 1.15, 0, 0)).toBe(0);
  });
  it('máximo comprável nunca passa do ouro', () => {
    for (const ouro of [0, 14, 15, 32.25, 1000, 123456, 1e30]) {
      const n = maxCompravel(15, 1.15, 0, ouro);
      expect(custoN(15, 1.15, 0, n)).toBeLessThanOrEqual(ouro);
      expect(custoN(15, 1.15, 0, n + 1)).toBeGreaterThan(ouro);
    }
  });
  it('protege contra entradas inválidas', () => {
    expect(maxCompravel(15, 1.15, 0, NaN)).toBe(0);
    expect(maxCompravel(15, 1.15, 0, -5)).toBe(0);
    const o = oferta('max', 15, 1.15, 0, 0);
    expect(o.quantidade).toBe(1);
    expect(o.podeComprar).toBe(false);
    expect(Number.isFinite(custoN(15, 1.15, 5000, 10))).toBe(true);
  });
});

describe('acampamento', () => {
  it('começa com 15 de ouro e compra uma fogueira', () => {
    const s = criarEstadoInicial(0);
    expect(s.ouro).toBe(15);
    const s2 = comprarConstrucao(s, 'fogueira', 1);
    expect(s2.construcoes.fogueira).toBe(1);
    expect(s2.ouro).toBe(0);
    expect(s.construcoes.fogueira).toBe(0); // imutável
    expect(custoConstrucao('fogueira', 1)).toBeCloseTo(17.25);
  });
  it('não compra sem ouro', () => {
    const s = criarEstadoInicial(0);
    expect(comprarConstrucao(s, 'horta', 1)).toBe(s);
  });
  it('compra ×10 e ×Máx', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 1e6;
    const a = comprarConstrucao(s, 'fogueira', 10);
    expect(a.construcoes.fogueira).toBe(10);
    const max = ofertaConstrucao(s, 'fogueira', 'max');
    const b = comprarConstrucao(s, 'fogueira', 'max');
    expect(b.construcoes.fogueira).toBe(max.quantidade);
    expect(b.ouro).toBeGreaterThanOrEqual(0);
    expect(b.ouro).toBeLessThan(custoConstrucao('fogueira', max.quantidade));
  });
  it('marcos 25/50/100 dobram a produção', () => {
    expect(producaoBase('fogueira', 24)).toBeCloseTo(12);
    expect(producaoBase('fogueira', 25)).toBeCloseTo(25);
    expect(producaoBase('fogueira', 50)).toBeCloseTo(100);
    expect(producaoBase('fogueira', 100)).toBeCloseTo(400);
  });
  it('ouro por segundo soma construções e aplica multiplicadores globais', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.fogueira = 2;
    s.construcoes.horta = 1;
    expect(calcularOuroPorSegundo(s)).toBeCloseTo(5);
    s.ecos = 10; // ×1,05 por Eco
    expect(calcularOuroPorSegundo(s)).toBeCloseTo(5 * 1.05 ** 10);
    s.arvoreEcos.ganancia = 1; // ×1,25, e o Eco gasto continua valendo
    expect(calcularOuroPorSegundo(s)).toBeCloseTo(5 * 1.05 ** 11 * 1.25);
  });
  it('o tick gera ouro do acampamento', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.horta = 1;
    s.herois.bruna.nivel = 0; // sem combate
    const r = tick(s, 2.5).estado;
    expect(r.ouro).toBeCloseTo(15 + 10);
    expect(r.estatisticas.ouroTotal).toBeCloseTo(10);
  });
  it('construção fica escondida até 50% do custo', () => {
    const s = criarEstadoInicial(0);
    expect(construcaoRevelada(s, 'fogueira')).toBe(true);
    expect(construcaoRevelada(s, 'horta')).toBe(false);
    s.ouro = 60;
    expect(construcaoRevelada(s, 'horta')).toBe(true);
  });
});
