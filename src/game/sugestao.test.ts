import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import { monstrosPorAndar } from './refroes';
import { comprarSugestao, ganhoDeDano, ganhoDeOuro, melhorCompra } from './sugestao';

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
    s.construcoes = { fogueira: 50, horta: 50, mina: 50, ferraria: 50, mercado: 50, biblioteca: 50 };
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

describe('o que o botão promete', () => {
  it('diz quanto o dano cresce com a compra, e a compra cumpre', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 20;
    s.herois.ravi.nivel = 20;
    s.ouro = 1e9;
    const sug = { tipo: 'heroi' as const, id: 'bruna' as const, quantidade: 5, custo: 1, podeComprar: true };
    const ganho = ganhoDeDano(s, sug);
    expect(ganho).toBeGreaterThan(0);
    expect(calcularDPS(comprarSugestao(s, sug)) / calcularDPS(s) - 1).toBeCloseTo(ganho, 6);
  });
  it('a Fogueira se mede em ouro, e não em dano', () => {
    const s = criarEstadoInicial(0);
    const sug = { tipo: 'construcao' as const, id: 'fogueira' as const, quantidade: 1, custo: 15, podeComprar: true };
    expect(ganhoDeDano(s, sug)).toBe(0);
    expect(ganhoDeOuro(s, sug)).toBeGreaterThan(0);
  });
  it('quem perdeu de um chefe só recebe sugestão de dano', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 30;
    s.andarAtual = 9;
    s.andarMax = 9;
    s.monstrosNoAndar = monstrosPorAndar(s);
    s.combate.autoSubir = false;
    s.combate.voltaDano = 1e9;
    s.ouro = 1e7;
    const sug = melhorCompra(s)!;
    expect(ganhoDeDano(s, sug)).toBeGreaterThan(0);
  });
  it('herói novo que cabe no bolso vem antes de tudo', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 30;
    s.ouro = 300;
    expect(melhorCompra(s)).toMatchObject({ tipo: 'heroi', id: 'ravi', podeComprar: true });
  });
  it('com muitos níveis, cada compra é um passo que se nota', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 210;
    s.ouro = 1e30;
    s.construcoes = { fogueira: 60, horta: 60, mina: 60, ferraria: 60, mercado: 60, biblioteca: 60 };
    for (const h of Object.values(s.herois)) h.nivel = 210;
    const sug = melhorCompra(s)!;
    expect(sug.tipo).toBe('heroi');
    expect(sug.quantidade).toBeGreaterThanOrEqual(11);
  });
  it('herói perto da habilidade ganha os níveis que faltam para aprender', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = s.andarMax = 29;
    s.herois.bruna.nivel = 175;
    s.herois.ravi.nivel = 125;
    s.herois.lucia.nivel = 100;
    s.herois.tome.nivel = 1;
    s.herois.kira.nivel = s.herois.icaro.nivel = 30;
    s.construcoes = { fogueira: 12, horta: 12, mina: 12, ferraria: 12, mercado: 12, biblioteca: 12 };
    s.ouro = 3e6;
    expect(melhorCompra(s)).toMatchObject({ tipo: 'heroi', id: 'tome', aprende: true, quantidade: 9, podeComprar: true });
  });
});
