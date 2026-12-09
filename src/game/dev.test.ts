import { describe, expect, it } from 'vitest';
import { devAndar, devEcos, devItem, devOuro } from './dev';
import { criarEstadoInicial } from './estado';
import { hpInimigo } from './monstros';

describe('ferramentas dev', () => {
  it('mexem no estado sem quebrar nada', () => {
    let s = criarEstadoInicial(0);
    s = devOuro(s, 10, 1e6);
    expect(s.ouro).toBe(15 + 1e6);
    s = devAndar(s, 10);
    expect(s.andarAtual).toBe(11);
    expect(s.andarMax).toBe(11);
    expect(s.combate.hpMax).toBe(hpInimigo(11));
    s = devAndar(s, -50);
    expect(s.andarAtual).toBe(1);
    expect(s.andarMax).toBe(11);
    s = devEcos(s, 10);
    expect(s.ecos).toBe(10);
    s = devItem(s, () => 0.5, 'lendario');
    expect(s.inventario[0].raridade).toBe('lendario');
    expect(s.inventario[0].andar).toBe(11);
  });
});
