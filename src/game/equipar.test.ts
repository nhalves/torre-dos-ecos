import { describe, expect, it } from 'vitest';
import { INVENTARIO_MAX } from './config';
import { equiparMelhores } from './equipar';
import { basesSemFigura } from './data/figurasItem';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import type { GameState, Item, Raridade, Slot } from './types';

const item = (id: string, slot: Slot, raridade: Raridade, andar = 1): Item => ({ id, nome: id, slot, raridade, andar, melhoria: 0, novo: true });
const ids = (s: GameState) =>
  [...s.inventario.map((i) => i.id), ...Object.values(s.herois).flatMap((h) => Object.values(h.equip).flatMap((e) => (e ? [e.id] : [])))].sort();

describe('equipar melhores', () => {
  it('dá a melhor arma a quem mais bate e não perde itens', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 10;
    s.herois.ravi.nivel = 50;
    s.herois.bruna.equip.arma = item('epica', 'arma', 'epico');
    s.inventario = [item('comum', 'arma', 'comum'), item('lendaria', 'arma', 'lendario'), item('anel', 'amuleto', 'raro')];
    const r = equiparMelhores(s);
    expect(r.herois.ravi.equip.arma?.id).toBe('lendaria');
    expect(r.herois.bruna.equip.arma?.id).toBe('epica');
    expect(r.inventario.map((i) => i.id)).toEqual(['comum']);
    expect(ids(r)).toEqual(ids(s));
    expect(calcularDPS(r)).toBeGreaterThan(calcularDPS(s));
  });

  it('usa os itens de quem está fora do grupo sem estourar a mochila cheia', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.equip.arma = item('fraca', 'arma', 'comum');
    s.herois.icaro.equip.arma = item('forte', 'arma', 'lendario');
    s.inventario = Array.from({ length: INVENTARIO_MAX }, (_, i) => item(`x${i}`, 'armadura', 'comum'));
    const r = equiparMelhores(s);
    expect(r.herois.bruna.equip.arma?.id).toBe('forte');
    expect(r.herois.icaro.equip.arma?.id).toBe('fraca');
    expect(r.inventario.length).toBeLessThanOrEqual(INVENTARIO_MAX);
    expect(ids(r)).toEqual(ids(s));
  });

  it('não fica trocando peças iguais entre heróis', () => {
    const s = criarEstadoInicial(0);
    s.herois.bruna.nivel = 10;
    s.herois.ravi.nivel = 500;
    s.herois.bruna.equip.arma = item('a', 'arma', 'raro');
    s.herois.ravi.equip.arma = item('b', 'arma', 'raro');
    expect(equiparMelhores(s)).toBe(s);
  });

  it('não muda nada quando já está no melhor arranjo', () => {
    const s = criarEstadoInicial(0);
    s.inventario = [item('a', 'arma', 'raro'), item('b', 'arma', 'comum')];
    const r = equiparMelhores(s);
    expect(equiparMelhores(r)).toBe(r);
  });

  it('todo nome de item tem desenho', () => {
    expect(basesSemFigura()).toEqual([]);
  });
});
