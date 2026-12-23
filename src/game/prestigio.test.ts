import { describe, expect, it } from 'vitest';
import { calcularOuroPorSegundo } from './acampamento';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import { comprarNo, custoNo, ecosAoPrestigiar, ecosPorAndar, podeComprarNo,
  efeitoDaCompra,
  valeComprarNo, prestigiar, prestigioLiberado, proximoAndarComMaisEcos } from './prestigio';
import type { Item } from './types';

const arma: Item = { id: 'a', nome: 'Espada', slot: 'arma', raridade: 'raro', andar: 30, melhoria: 1, novo: false };

describe('prestígio', () => {
  it('libera no andar 30', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 29;
    expect(prestigioLiberado(s)).toBe(false);
    expect(prestigiar(s)).toBe(s);
    s.andarMax = 30;
    expect(prestigioLiberado(s)).toBe(true);
  });
  it('fórmula de Ecos: piso(((andar − 20) / 5) ^ 1,5) a partir do andar 30', () => {
    expect(ecosPorAndar(29)).toBe(0);
    expect(ecosPorAndar(30)).toBe(2); // 2^1,5 = 2,83
    expect(ecosPorAndar(35)).toBe(5); // 3^1,5 = 5,19
    expect(ecosPorAndar(45)).toBe(11); // 5^1,5 = 11,18
    expect(ecosPorAndar(75)).toBe(36); // 11^1,5 = 36,48
    expect(ecosPorAndar(NaN)).toBe(0);
  });
  it('próximo andar com mais Ecos', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 30;
    expect(proximoAndarComMaisEcos(s)).toBe(31); // (11/5)^1,5 = 3,26
  });
  it('reseta e mantém o que deve', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 45;
    s.andarAtual = 44;
    s.ouro = 1e9;
    s.ecos = 3;
    s.fragmentos = 77;
    s.conquistas = ['andar10'];
    s.herois.bruna.nivel = 200;
    s.herois.ravi.nivel = 50;
    s.herois.bruna.equip.arma = arma;
    s.inventario = [{ ...arma, id: 'b' }];
    s.construcoes.mina = 10;
    s.estatisticas.monstrosDerrotados = 5000;
    const r = prestigiar(s, 99);
    expect(r.ecos).toBe(3 + 11);
    expect(r.estatisticas.ecosTotais).toBe(11);
    expect(r.estatisticas.prestigios).toBe(1);
    expect(r.estatisticas.monstrosDerrotados).toBe(5000);
    expect(r.estatisticas.inicioRun).toBe(99);
    expect(r.ouro).toBe(15);
    expect(r.andarAtual).toBe(1);
    expect(r.andarMax).toBe(1);
    expect(r.herois.bruna.nivel).toBe(1);
    expect(r.herois.ravi.nivel).toBe(0);
    expect(r.herois.bruna.equip.arma?.id).toBe('a');
    expect(r.inventario.length).toBe(1);
    expect(r.fragmentos).toBe(77);
    expect(r.conquistas).toEqual(['andar10']);
    expect(r.construcoes.mina).toBe(0);
    expect(r.combate.hp).toBe(10);
  });
  it('cada Eco não gasto multiplica dano e ouro por 1,05, com freio depois de 100', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.fogueira = 2;
    const dps = calcularDPS(s);
    const ops = calcularOuroPorSegundo(s);
    s.ecos = 4;
    expect(calcularDPS(s)).toBeCloseTo(dps * 1.05 ** 4);
    expect(calcularOuroPorSegundo(s)).toBeCloseTo(ops * 1.05 ** 4);
    s.ecos = 100;
    expect(calcularDPS(s) / dps).toBeCloseTo(1.05 ** 100, 5);
    s.ecos = 400;
    expect(calcularDPS(s) / dps / 1.05 ** 200).toBeCloseTo(1);
  });
  it('árvore: custo 1, 2, 4, 8 e limites', () => {
    expect([0, 1, 2, 3].map(custoNo)).toEqual([1, 2, 4, 8]);
    let s = criarEstadoInicial(0);
    s.ecos = 100;
    s = comprarNo(s, 'ganancia');
    s = comprarNo(s, 'ganancia');
    expect(s.arvoreEcos.ganancia).toBe(2);
    expect(s.ecos).toBe(97);
    for (let i = 0; i < 10; i++) s = comprarNo(s, 'paciencia');
    expect(s.arvoreEcos.paciencia).toBe(4);
    expect(podeComprarNo(s, 'paciencia')).toBe(false);
    const pobre = { ...s, ecos: 0 };
    expect(comprarNo(pobre, 'furia')).toBe(pobre);
  });
  it('compra que enfraquece o grupo não ganha destaque', () => {
    const s = criarEstadoInicial(0);
    s.ecos = 16;
    expect(efeitoDaCompra(s, 'furia').dano).toBeCloseTo(1.25 / 1.05);
    expect(efeitoDaCompra(s, 'furia').ouro).toBeCloseTo(1 / 1.05);
    expect(valeComprarNo(s, 'furia')).toBe(true);
    s.arvoreEcos.furia = 3;
    expect(podeComprarNo(s, 'furia')).toBe(true);
    expect(efeitoDaCompra(s, 'furia').dano).toBeLessThan(1);
    expect(valeComprarNo(s, 'furia')).toBe(false);
    // o efeito mostrado é o que a compra faz de verdade
    const e = efeitoDaCompra(s, 'furia');
    expect(calcularDPS(comprarNo(s, 'furia')) / calcularDPS(s)).toBeCloseTo(e.dano);
    s.arvoreEcos.paciencia = 1;
    expect(valeComprarNo(s, 'paciencia')).toBe(true); // custa 2 Ecos, menos de 10% da força
    s.arvoreEcos.paciencia = 3;
    expect(valeComprarNo(s, 'paciencia')).toBe(false);
  });
  it('Herança e Salto mudam o começo da run', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 30;
    s.arvoreEcos.heranca = 2;
    s.arvoreEcos.salto = 3;
    const r = prestigiar(s);
    expect(r.ouro).toBe(100_000);
    expect(r.andarAtual).toBe(15);
    s.arvoreEcos.salto = 2; // andar 10 é chefe: começa no 9
    expect(prestigiar(s).andarAtual).toBe(9);
  });
  it('não perde ecos ao calcular', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 1000;
    expect(Number.isFinite(ecosAoPrestigiar(s))).toBe(true);
  });
});
