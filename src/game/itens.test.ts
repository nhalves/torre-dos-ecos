import { describe, expect, it } from 'vitest';
import { MELHORIA_MAX, INVENTARIO_MAX } from './config';
import { criarEstadoInicial } from './estado';
import { calcularDPS } from './herois';
import {
  bonusItem,
  chanceDrop,
  custoMelhoria,
  desequipar,
  desmontar,
  desmontarRaridade,
  diferencaAoEquipar,
  efeitoItem,
  equipar,
  gerarItem,
  melhorar,
  multOuroAmuletos,
  receberItem,
  sortearRaridade,
  tentarDrop,
} from './itens';
import { ouroInimigo } from './monstros';
import type { EventoJogo, Item } from './types';

function item(parcial: Partial<Item> = {}): Item {
  return { id: 'x1', nome: 'Espada de Teste', slot: 'arma', raridade: 'comum', andar: 0 + 1, melhoria: 0, novo: true, ...parcial };
}

function sequencia(valores: number[]): () => number {
  let i = 0;
  return () => valores[i++ % valores.length];
}

describe('equipamentos', () => {
  it('bônus escala com raridade, andar e melhoria', () => {
    expect(bonusItem(item({ raridade: 'comum', andar: 1 }))).toBeCloseTo(0.1 * 1.01);
    expect(bonusItem(item({ raridade: 'lendario', andar: 100 }))).toBeCloseTo(8);
    expect(bonusItem(item({ raridade: 'raro', andar: 50, melhoria: 10 }))).toBeCloseTo(0.6 * 1.5 * 2);
  });
  it('armadura e amuleto valem metade da arma', () => {
    expect(efeitoItem(item({ slot: 'armadura', raridade: 'epico', andar: 100 }))).toBeCloseTo(1.5);
    expect(efeitoItem(item({ slot: 'amuleto', raridade: 'epico', andar: 100 }))).toBeCloseTo(1.5);
    expect(efeitoItem(item({ slot: 'arma', raridade: 'epico', andar: 100 }))).toBeCloseTo(3);
  });
  it('chances de drop: 3% normal, 100% chefe, +1% por Sorte', () => {
    const s = criarEstadoInicial(0);
    expect(chanceDrop(s, false)).toBeCloseTo(0.03);
    expect(chanceDrop(s, true)).toBe(1);
    s.arvoreEcos.sorte = 5;
    expect(chanceDrop(s, false)).toBeCloseTo(0.08);
  });
  it('sorteio de raridade respeita as tabelas', () => {
    expect(sortearRaridade(false, () => 0)).toBe('comum');
    expect(sortearRaridade(false, () => 0.999)).toBe('epico'); // lendário 0% em monstro normal
    expect(sortearRaridade(true, () => 0.999)).toBe('lendario');
    // distribuição aproximada
    let lend = 0;
    let r = 1;
    const rng = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 20000; i++) if (sortearRaridade(true, rng) === 'lendario') lend++;
    expect(lend / 20000).toBeGreaterThan(0.01);
    expect(lend / 20000).toBeLessThan(0.03);
  });
  it('gera item com nível = andar e id único', () => {
    const s = criarEstadoInicial(0);
    const a = gerarItem(s, 17, false, () => 0.5);
    const b = gerarItem(s, 17, false, () => 0.5);
    expect(a.andar).toBe(17);
    expect(a.id).not.toBe(b.id);
    expect(a.nome.length).toBeGreaterThan(3);
  });
  it('drop entra na mochila e mochila cheia desmonta sozinha', () => {
    const s = criarEstadoInicial(0);
    const ev: EventoJogo[] = [];
    tentarDrop(s, true, sequencia([0.1, 0.1, 0.1, 0.1, 0.1]), ev);
    expect(s.inventario.length).toBe(1);
    for (let i = 0; i < INVENTARIO_MAX; i++) receberItem(s, item({ id: `k${i}` }), ev);
    expect(s.inventario.length).toBe(INVENTARIO_MAX);
    expect(s.fragmentos).toBe(1);
    expect(ev.at(-1)).toMatchObject({ tipo: 'drop', desmontadoAuto: true });
  });
  it('mochila cheia: Épico e Lendário entram no lugar da peça mais fraca', () => {
    const s = criarEstadoInicial(0);
    s.inventario = Array.from({ length: INVENTARIO_MAX }, (_, i) => item({ id: `k${i}`, raridade: i === 7 ? 'comum' : 'raro' }));
    receberItem(s, item({ id: 'novo', raridade: 'lendario' }), []);
    expect(s.inventario.length).toBe(INVENTARIO_MAX);
    expect(s.inventario.some((i) => i.id === 'novo')).toBe(true);
    expect(s.inventario.some((i) => i.id === 'k7')).toBe(false);
    expect(s.fragmentos).toBe(1);
    s.inventario = s.inventario.map((i) => ({ ...i, raridade: 'epico' }));
    receberItem(s, item({ id: 'outro', raridade: 'epico' }), []);
    expect(s.inventario.length).toBe(INVENTARIO_MAX + 1); // só havia peças raras: passa do limite, não perde nada
  });
  it('desmontar sozinho só pega a raridade escolhida e o que não melhora ninguém', () => {
    const s = criarEstadoInicial(0);
    s.configuracoes.desmontarAuto = 'comum';
    receberItem(s, item({ id: 'a' }), []); // Bruna está sem arma: melhora
    expect(s.inventario.length).toBe(1);
    s.herois.bruna.equip.arma = item({ id: 'b', raridade: 'raro' });
    receberItem(s, item({ id: 'c' }), []);
    expect(s.inventario.length).toBe(1);
    receberItem(s, item({ id: 'd', raridade: 'incomum' }), []);
    expect(s.inventario.length).toBe(2);
  });
  it('equipar troca com o item antigo e muda o DPS', () => {
    const s = criarEstadoInicial(0);
    s.inventario = [item({ id: 'a', raridade: 'lendario', andar: 100 }), item({ id: 'b' })];
    const antes = calcularDPS(s);
    const e1 = equipar(s, 'a', 'bruna');
    expect(e1.herois.bruna.equip.arma?.id).toBe('a');
    expect(e1.inventario.map((i) => i.id)).toEqual(['b']);
    expect(calcularDPS(e1)).toBeCloseTo(antes * 9);
    expect(diferencaAoEquipar(e1, e1.inventario[0], 'bruna')).toBeLessThan(0);
    const e2 = equipar(e1, 'b', 'bruna');
    expect(e2.herois.bruna.equip.arma?.id).toBe('b');
    expect(e2.inventario.map((i) => i.id)).toEqual(['a']);
    // herói não recrutado não equipa
    expect(equipar(s, 'a', 'ravi')).toBe(s);
    const e3 = desequipar(e2, 'bruna', 'arma');
    expect(e3.herois.bruna.equip.arma).toBeNull();
    expect(e3.inventario.length).toBe(2);
  });
  it('amuleto aumenta o ouro por monstro', () => {
    const s = criarEstadoInicial(0);
    s.inventario = [item({ id: 'a', slot: 'amuleto', raridade: 'epico', andar: 100 })];
    const antes = ouroInimigo(s, 20);
    const e = equipar(s, 'a', 'bruna');
    expect(multOuroAmuletos(e)).toBeCloseTo(2.5);
    expect(ouroInimigo(e, 20)).toBeCloseTo(antes * 2.5);
  });
  it('desmontar dá fragmentos e desmontar comuns limpa só os comuns', () => {
    const s = criarEstadoInicial(0);
    s.inventario = [item({ id: 'a' }), item({ id: 'b', raridade: 'epico' }), item({ id: 'c' })];
    expect(desmontar(s, 'b').fragmentos).toBe(40);
    const r = desmontarRaridade(s, 'comum');
    expect(r.inventario.map((i) => i.id)).toEqual(['b']);
    expect(r.fragmentos).toBe(2);
  });
  it('melhorar gasta fragmentos e para no último nível', () => {
    const s = criarEstadoInicial(0);
    s.inventario = [item({ id: 'a', raridade: 'raro' })];
    s.fragmentos = 500_000;
    expect(custoMelhoria(s.inventario[0])).toBe(20);
    let e = s;
    for (let i = 0; i < MELHORIA_MAX + 10; i++) e = melhorar(e, 'a');
    expect(e.inventario[0].melhoria).toBe(MELHORIA_MAX);
    expect(custoMelhoria(e.inventario[0])).toBeNull();
    expect(e.fragmentos).toBe(500_000 - 10 * MELHORIA_MAX * (MELHORIA_MAX + 1));
    expect(melhorar(s, 'a', true)).toEqual(e);
    // com pouco, vai até onde der e não passa do bolso
    const curto = melhorar({ ...s, fragmentos: 70 }, 'a', true);
    expect(curto.inventario[0].melhoria).toBe(2);
    expect(curto.fragmentos).toBe(10);
    expect(curto.estatisticas.melhoriasFeitas).toBe(2);
    // sem fragmentos não melhora
    const pobre = { ...s, fragmentos: 0 };
    expect(melhorar(pobre, 'a')).toBe(pobre);
  });
});
