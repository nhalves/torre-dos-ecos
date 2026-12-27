import { calcularOuroPorSegundo } from './acampamento';
import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import { hpMonstro, ouroInimigo } from './monstros';
import { aplicarGanhosOffline, calcularGanhosOffline, limiteOfflineS, tempoFora } from './offline';

describe('ganhos offline', () => {
  it('limite de 8 h, +4 h por Paciência', () => {
    const s = criarEstadoInicial(0);
    expect(limiteOfflineS(s)).toBe(8 * 3600);
    s.arvoreEcos.paciencia = 4;
    expect(limiteOfflineS(s)).toBe(24 * 3600);
  });
  it('relógio voltando não dá ganho', () => {
    expect(tempoFora(1000, 5000)).toBe(0);
    expect(tempoFora(65_000, 5000)).toBe(60);
    expect(tempoFora(NaN, 0)).toBe(0);
  });
  it('soma acampamento e 50% do combate, limitado ao máximo', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.fogueira = 1;
    s.andarAtual = 5;
    s.herois.bruna.nivel = 10;
    const g = calcularGanhosOffline(s, 100 * 3600);
    expect(g.segundos).toBe(8 * 3600);
    expect(g.ouroAcampamento).toBeCloseTo(calcularOuroPorSegundo(s) * 8 * 3600);
    const tempoAbate = hpMonstro(5) / calcularDPS(s) + 0.25;
    const abates = Math.floor((8 * 3600) / tempoAbate);
    expect(g.abates).toBe(abates);
    expect(g.ouroCombate).toBeCloseTo(abates * ouroInimigo(s, 5, false) * 0.5);
    expect(g.total).toBeCloseTo(g.ouroAcampamento + g.ouroCombate);
  });
  it('não sobe de andar nem gera itens', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 1000;
    const g = calcularGanhosOffline(s, 3600);
    const r = aplicarGanhosOffline(s, g);
    expect(r.andarAtual).toBe(1);
    expect(r.inventario.length).toBe(0);
    expect(r.ouro).toBeCloseTo(15 + g.total);
  });
  it('valores inválidos não quebram', () => {
    const s = criarEstadoInicial(0);
    const g = calcularGanhosOffline(s, -50);
    expect(g.total).toBe(0);
    expect(calcularGanhosOffline(s, NaN).total).toBe(0);
  });
});
