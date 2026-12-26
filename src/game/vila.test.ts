import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { enviarExpedicao, passarExpedicoes } from './expedicoes';
import { recargaDaHabilidade } from './habilidades';
import { calcularDPS } from './herois';
import { desmontar, melhorar } from './itens';
import { ouroInimigo } from './monstros';
import { calcularGanhosOffline } from './offline';
import { melhorCompra } from './sugestao';
import type { Item } from './types';
import { bonusVila, nivelVila } from './vila';

const arma = (id: string): Item => ({ id, nome: 'Espada', slot: 'arma', raridade: 'raro', andar: 100, melhoria: 0, novo: false });

describe('vila útil', () => {
  it('nível sobe na primeira unidade e em cada marco', () => {
    expect([0, 1, 24, 25, 50, 100, 149, 150, 400].map(nivelVila)).toEqual([0, 1, 1, 2, 3, 4, 4, 5, 10]);
  });

  it('cada construção ajuda em uma coisa', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 10;
    s.herois.ravi.nivel = 10;
    s.herois.bruna.equip.arma = arma('a');
    const antes = { dps: calcularDPS(s), ouro: ouroInimigo(s, 5, false), recarga: recargaDaHabilidade(s, 'bruna'), fora: calcularGanhosOffline(s, 3600).ouroCombate };
    s.construcoes.mercado = 25;
    expect(ouroInimigo(s, 5, false)).toBeCloseTo(antes.ouro * 1.2);
    s.construcoes.mercado = 0;
    s.construcoes.ferraria = 25;
    expect(calcularDPS(s)).toBeGreaterThan(antes.dps);
    s.construcoes.ferraria = 0;
    s.construcoes.biblioteca = 25;
    expect(recargaDaHabilidade(s, 'bruna')).toBeCloseTo(antes.recarga / 1.1);
    s.construcoes.fogueira = 25;
    expect(calcularGanhosOffline(s, 3600).ouroCombate).toBeCloseTo(antes.fora * 1.2);
  });

  it('Horta apressa quem já está viajando', () => {
    const s = criarEstadoInicial(0);
    s.andarMax = 32;
    s.herois.ravi.nivel = 5;
    const v = enviarExpedicao(s, 'rio', 'ravi');
    v.construcoes.horta = 25;
    passarExpedicoes(v, 600, []);
    expect(v.expedicoes[0].resta).toBeCloseTo(3600 - 720);
  });

  it('Mina dá mais fragmentos, mas melhorar e desmontar nunca dá lucro', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.mina = 2000;
    s.fragmentos = 1e6;
    s.inventario = [arma('x')];
    const direto = desmontar(s, 'x').fragmentos;
    expect(direto - s.fragmentos).toBe(Math.round(10 * (1 + s.inventario[0].andar / 100) * (1 + bonusVila(s, 'mina'))));
    let m = s;
    for (let i = 0; i < 10; i++) m = melhorar(m, 'x');
    expect(desmontar(m, 'x').fragmentos).toBeLessThan(direto);
  });

  it('a sugestão de compra enxerga o próximo marco da Ferraria', () => {
    const s = criarEstadoInicial(0);
    s.andarAtual = s.andarMax = 60;
    for (const h of Object.values(s.herois)) {
      h.nivel = 200;
      h.equip.arma = { ...arma('a'), raridade: 'lendario' };
    }
    s.construcoes = { fogueira: 100, horta: 100, mina: 100, ferraria: 40, mercado: 100, biblioteca: 100 };
    s.ouro = 1e9;
    expect(melhorCompra(s)).toMatchObject({ tipo: 'construcao', id: 'ferraria', quantidade: 10, ateMarco: true });
  });
});
