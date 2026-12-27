import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { ganhoDaCompra, melhorCompra } from './sugestao';

describe('melhor compra', () => {
  it('no começo sugere algo que cabe nos 15 de ouro', () => {
    const r = melhorCompra(criarEstadoInicial(0));
    expect(r?.podeComprar).toBe(true);
    expect(r!.custo).toBeLessThanOrEqual(15);
  });

  it('sem ouro, mostra a mais barata como meta', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 0;
    const r = melhorCompra(s);
    expect(r?.podeComprar).toBe(false);
    expect(r?.custo).toBeGreaterThan(0);
  });

  it('nunca sugere herói que ainda nem apareceu', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 1e12;
    s.construcoes = { fogueira: 500, horta: 500, mina: 500, ferraria: 500, mercado: 500, biblioteca: 500 };
    const r = melhorCompra(s);
    if (r?.tipo === 'heroi') expect(['bruna', 'ravi']).toContain(r.id);
  });
});

describe('melhor compra com o bolso cheio', () => {
  it('não fica pedindo compras de troco', () => {
    const s = criarEstadoInicial(0);
    s.ouro = 4e7;
    s.herois.bruna.nivel = 160;
    s.herois.ravi.nivel = 130;
    s.herois.lucia.nivel = 110;
    expect(melhorCompra(s)!.custo).toBeGreaterThan(1000);
  });
});

describe('ganhoDaCompra', () => {
  it('diz o dano que o herói soma e o ouro que a construção rende', () => {
    const s = criarEstadoInicial(0);
    const heroi = ganhoDaCompra(s, { tipo: 'heroi', id: 'bruna', quantidade: 1, custo: 1, podeComprar: true });
    expect(heroi).toBeGreaterThan(0);
    expect(ganhoDaCompra(s, { tipo: 'heroi', id: 'bruna', quantidade: 10, custo: 1, podeComprar: true })).toBeGreaterThan(heroi);
    expect(ganhoDaCompra(s, { tipo: 'construcao', id: 'horta', quantidade: 2, custo: 1, podeComprar: true })).toBeCloseTo(8);
  });
});
