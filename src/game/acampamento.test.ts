import { describe, expect, it } from 'vitest';
import { calcularOuroPorSegundo, comprarConstrucao, construcaoRevelada, custoConstrucao, ofertaConstrucao } from './acampamento';
import { NIVEL_VILA_MAX } from './config';
import { IDS_CONSTRUCOES } from './data/construcoes';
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
    const s2 = comprarConstrucao(s, 'fogueira');
    expect(s2.construcoes.fogueira).toBe(1);
    expect(s2.ouro).toBe(0);
    expect(s.construcoes.fogueira).toBe(0); // imutável
    expect(s2.estatisticas.construcoesCompradas.fogueira).toBe(1);
  });
  it('não compra sem ouro', () => {
    const s = criarEstadoInicial(0);
    expect(comprarConstrucao(s, 'horta')).toBe(s);
  });
  it('cada nível custa bem mais que o anterior, e a distância entre eles cresce', () => {
    for (const id of IDS_CONSTRUCOES) {
      let salto = 1;
      for (let n = 0; n < 20; n++) {
        const este = custoConstrucao(id, n + 1) / custoConstrucao(id, n);
        expect(este).toBeGreaterThan(salto);
        salto = este;
      }
      expect(custoConstrucao(id, 1e6)).toBe(Number.MAX_VALUE);
    }
  });
  it('compra um nível por vez e para no último', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 1e300;
    expect(comprarConstrucao(s, 'fogueira').construcoes.fogueira).toBe(1);
    s.construcoes.fogueira = NIVEL_VILA_MAX;
    expect(ofertaConstrucao(s, 'fogueira')).toMatchObject({ quantidade: 0, podeComprar: false });
    expect(comprarConstrucao(s, 'fogueira')).toBe(s);
  });
  it('só a Fogueira rende ouro, e rende mais conforme a torre sobe', () => {
    const s = criarEstadoInicial(0);
    expect(calcularOuroPorSegundo(s)).toBe(0);
    s.construcoes = { fogueira: 0, horta: 9, mina: 9, ferraria: 9, mercado: 9, biblioteca: 9 };
    expect(calcularOuroPorSegundo(s)).toBe(0);
    s.construcoes.fogueira = 2;
    const embaixo = calcularOuroPorSegundo(s);
    expect(embaixo).toBeGreaterThan(0);
    s.andarMax = 60;
    expect(calcularOuroPorSegundo(s)).toBeGreaterThan(embaixo * 100);
    s.construcoes.fogueira = 4;
    s.andarMax = 1e9;
    expect(Number.isFinite(calcularOuroPorSegundo(s))).toBe(true);
  });
  it('um segundo de jogo paga um segundo de Fogueira', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.fogueira = 1;
    s.combate.hp = s.combate.hpMax = 1e30;
    const r = tick(s, 1, () => 0.99).estado;
    expect(r.ouro - s.ouro).toBeCloseTo(calcularOuroPorSegundo(s), 5);
  });
  it('a construção aparece com metade do custo no bolso e não some mais', () => {
    const s = criarEstadoInicial(0);
    s.ouro = custoConstrucao('horta', 0) * 0.4;
    expect(construcaoRevelada(s, 'horta')).toBe(false);
    s.ouro = custoConstrucao('horta', 0) * 0.5;
    expect(construcaoRevelada(s, 'horta')).toBe(true);
    s.ouro = 0;
    s.estatisticas.construcoesCompradas.horta = 1;
    expect(construcaoRevelada(s, 'horta')).toBe(true);
  });
});
