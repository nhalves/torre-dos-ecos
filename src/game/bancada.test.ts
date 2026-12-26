import { describe, expect, it } from 'vitest';
import { bancadaAberta, custoDaFusao, fundir, pecasParadas, raridadeSeguinte, tipoQueFalta } from './bancada';
import { ANDAR_BANCADA, PECAS_NA_FUSAO } from './config';
import { IDS_HEROIS } from './data/herois';
import { criarEstadoInicial } from './estado';
import { desmontar, fragmentosDoItem } from './itens';
import type { GameState, Item, Raridade, Slot } from './types';

const meio = () => 0.5;
let n = 1000;
const peca = (raridade: Raridade, andar = 10, slot: Slot = 'arma', melhoria = 0): Item => ({ id: `i${n++}`, nome: 'Espada de Ferro', slot, raridade, andar, melhoria, novo: false });

/** Grupo inteiro vestido de Lendárias: tudo o que for mais fraco está parado. */
function vestido(andar = 200): GameState {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = andar;
  s.proximoId = 5000;
  s.fragmentos = 1e6;
  for (const id of IDS_HEROIS) {
    s.herois[id].nivel = 100;
    for (const slot of ['arma', 'armadura', 'amuleto'] as const) s.herois[id].equip[slot] = peca('lendario', 200, slot);
  }
  return s;
}
const varias = (q: number, r: Raridade, andar = 10) => Array.from({ length: q }, () => peca(r, andar));

describe('bancada', () => {
  it('abre no andar dela', () => {
    const s = vestido(ANDAR_BANCADA - 1);
    s.inventario = varias(5, 'comum');
    expect(bancadaAberta(s)).toBe(false);
    expect(fundir(s, 'tudo', '').estado).toBe(s);
    expect(bancadaAberta(vestido(ANDAR_BANCADA))).toBe(true);
  });

  it('cinco viram uma da raridade seguinte, do tipo pedido e na força do recorde', () => {
    for (const r of ['comum', 'incomum', 'raro', 'epico'] as const) {
      const s = vestido();
      s.inventario = varias(PECAS_NA_FUSAO, r);
      const f = fundir(s, r, 'amuleto', meio);
      expect(f.itens).toHaveLength(1);
      expect(f.itens[0]).toMatchObject({ raridade: raridadeSeguinte(r), slot: 'amuleto', andar: 200, melhoria: 0 });
      expect(f.estado.inventario.map((i) => i.id)).toEqual([f.itens[0].id]);
      expect(f.estado.fragmentos).toBe(1e6 - custoDaFusao(s, r));
      expect(s.inventario).toHaveLength(PECAS_NA_FUSAO);
    }
  });

  it('faltando peça ou fragmento, nada muda', () => {
    const s = vestido();
    s.inventario = varias(PECAS_NA_FUSAO - 1, 'comum');
    expect(fundir(s, 'comum', '').estado).toBe(s);
    s.inventario = varias(PECAS_NA_FUSAO, 'epico');
    s.fragmentos = custoDaFusao(s, 'epico') - 1;
    expect(fundir(s, 'epico', '').estado).toBe(s);
    expect(fundir(s, 'tudo', '').estado).toBe(s);
  });

  it('nunca usa peça melhorada, equipada ou que ainda serve para alguém', () => {
    const s = vestido();
    const melhorada = peca('epico', 10, 'arma', 1);
    // mais forte que as do grupo sem as melhorias delas: espera a troca
    for (const id of IDS_HEROIS) s.herois[id].equip.arma!.melhoria = 50;
    const nova = peca('lendario', 300);
    s.inventario = [melhorada, nova, ...varias(5, 'epico')];
    expect(pecasParadas(s).map((i) => i.id)).not.toContain(nova.id);
    const f = fundir(s, 'tudo', '', meio);
    const ids = f.estado.inventario.map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining([melhorada.id, nova.id]));
    expect(f.estado.herois).toEqual(s.herois);
    // grupo sem nada: as seis melhores ficam guardadas para ele
    const nu = vestido();
    for (const id of IDS_HEROIS) nu.herois[id].equip.arma = null;
    nu.inventario = varias(10, 'comum');
    expect(pecasParadas(nu)).toHaveLength(4);
  });

  it('fundir tudo sobe de raridade em raridade e conta o que foi para o fogo', () => {
    const s = vestido();
    s.inventario = varias(125, 'comum');
    const f = fundir(s, 'tudo', 'arma', meio);
    expect(f.usadas).toBe(125);
    expect(f.itens.map((i) => i.raridade)).toEqual(['epico']);
    expect(f.estado.inventario).toHaveLength(1);
    expect(new Set(f.estado.inventario.map((i) => i.id)).size).toBe(1);
  });

  it('sem escolha, sai o tipo em que o grupo está mais fraco', () => {
    const s = vestido();
    s.herois.kira.equip.armadura = peca('comum', 1, 'armadura');
    expect(tipoQueFalta(s)).toBe('armadura');
    s.inventario = varias(5, 'raro');
    expect(fundir(s, 'raro', '', meio).itens[0].slot).toBe('armadura');
  });

  it('com muita coisa para fundir, os tipos se dividem', () => {
    const s = vestido(300);
    s.inventario = varias(60, 'epico');
    const { itens } = fundir(s, 'tudo', '', meio);
    expect(itens).toHaveLength(12);
    for (const slot of ['arma', 'armadura', 'amuleto']) expect(itens.filter((i) => i.slot === slot).length).toBeGreaterThanOrEqual(3);
  });

  it('fundir para desmontar uma Lendária dá prejuízo, com a mesma altura de peças', () => {
    const s = vestido();
    s.inventario = varias(5, 'epico', 200);
    const direto = s.inventario.reduce((t, i) => t + fragmentosDoItem(s, i), 0);
    const f = fundir(s, 'epico', '', meio);
    expect(desmontar(f.estado, f.itens[0].id).fragmentos).toBeLessThan(1e6 + direto);
  });
});
