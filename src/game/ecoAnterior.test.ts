import { describe, expect, it } from 'vitest';
import { dpsDoEco, forcaDoEco, limiteDoEco } from './ecoAnterior';
import { criarEstadoInicial } from './estado';
import { prestigiar } from './prestigio';
import { desserializar, serializar } from './save';
import { tick } from './tick';

function comEco() {
  const s = criarEstadoInicial(0);
  s.andarAtual = s.andarMax = s.estatisticas.andarMaxHistorico = 50;
  s.herois.bruna.nivel = 80;
  s.herois.lucia.nivel = 60;
  return prestigiar(s, 0);
}

describe('eco da subida anterior', () => {
  it('não existe antes do primeiro Sino', () => {
    const s = criarEstadoInicial(0);
    expect(limiteDoEco(s)).toBe(0);
    expect(dpsDoEco(s)).toBe(0);
  });

  it('guarda o grupo e a força da subida, e vai cansando até sumir', () => {
    const s = comEco();
    expect(s.ecoAnterior.herois).toEqual(['bruna', 'lucia']);
    expect(s.ecoAnterior.dps).toBeGreaterThan(0);
    expect(limiteDoEco(s)).toBe(45);
    expect(forcaDoEco(s, 1)).toBe(1);
    expect(forcaDoEco(s, 40)).toBeGreaterThan(0);
    expect(forcaDoEco(s, 40)).toBeLessThan(1);
    expect(forcaDoEco(s, 45)).toBe(0);
  });

  it('derruba inimigos sem nenhum herói contratado', () => {
    const s = comEco();
    const r = tick(s, 5);
    expect(r.estado.estatisticas.monstrosDerrotados).toBeGreaterThan(s.estatisticas.monstrosDerrotados);
  });

  it('valores estragados no save não viram dano infinito', () => {
    const ruim = JSON.parse(serializar(comEco()));
    ruim.ecoAnterior = { dps: 'x', andar: -4, herois: ['bruna', 'ninguem'] };
    const r = desserializar(JSON.stringify(ruim), 0);
    if (!r.ok) throw new Error('não carregou');
    expect(dpsDoEco(r.estado)).toBe(0);
    expect(r.estado.ecoAnterior.herois).toEqual(['bruna']);
  });
});
