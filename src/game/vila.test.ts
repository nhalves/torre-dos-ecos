import { describe, expect, it } from 'vitest';
import { criarEstadoInicial } from './estado';
import { recargaDaHabilidade } from './habilidades';
import { calcularDPS } from './herois';
import { desmontar, melhorar } from './itens';
import { ouroInimigo } from './monstros';
import type { Item } from './types';
import { bonusVila, textoUtilidade } from './vila';

const arma = (id: string): Item => ({ id, nome: 'Espada', slot: 'arma', raridade: 'raro', andar: 100, melhoria: 0, novo: false });

describe('vila útil', () => {
  it('cada construção ajuda em uma coisa', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 10;
    s.herois.ravi.nivel = 10;
    s.herois.bruna.equip.arma = arma('a');
    const antes = { dps: calcularDPS(s), ouro: ouroInimigo(s, 5, false), recarga: recargaDaHabilidade(s, 'bruna') };
    s.construcoes.mercado = 2;
    expect(ouroInimigo(s, 5, false)).toBeCloseTo(antes.ouro * 1.5);
    s.construcoes.mercado = 0;
    s.construcoes.ferraria = 1;
    expect(calcularDPS(s)).toBeGreaterThan(antes.dps);
    s.construcoes.ferraria = 0;
    s.construcoes.horta = 2;
    expect(calcularDPS(s)).toBeCloseTo(antes.dps * 1.5);
    s.construcoes.biblioteca = 1;
    expect(recargaDaHabilidade(s, 'bruna')).toBeCloseTo(antes.recarga / 1.1);
    expect(textoUtilidade('horta', 2)).toContain('50%');
  });

  it('Mina dá mais fragmentos, mas melhorar e desmontar nunca dá lucro', () => {
    const s = criarEstadoInicial(0);
    s.construcoes.mina = 40;
    s.fragmentos = 1e6;
    s.inventario = [arma('x')];
    const direto = desmontar(s, 'x').fragmentos;
    expect(direto - s.fragmentos).toBe(Math.round(10 * (1 + s.inventario[0].andar / 100) * (1 + bonusVila(s, 'mina'))));
    let m = s;
    for (let i = 0; i < 10; i++) m = melhorar(m, 'x');
    expect(desmontar(m, 'x').fragmentos).toBeLessThan(direto);
  });
});
