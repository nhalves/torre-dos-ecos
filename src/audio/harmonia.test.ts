import { describe, expect, it } from 'vitest';
import { afinar, notaDoAcerto } from './harmonia';
import { harmoniaDaRegiao, PASSOS_POR_CICLO } from './musica';
import { harmoniaDaPauta } from './pauta';

const todas = [
  ...Array.from({ length: 9 }, (_, regiao) => Array.from({ length: 16 }, (_, c) => harmoniaDaRegiao({ regiao, chefe: false }, c * (PASSOS_POR_CICLO / 4)))).flat(),
  ...Array.from({ length: 8 }, (_, c) => harmoniaDaPauta(c)),
];

describe('efeitos dentro da música', () => {
  it('toda nota afinada cai na escala da região, a um tom no máximo', () => {
    for (const h of todas)
      for (let n = 40; n < 100; n++) {
        const a = afinar(h, n);
        expect(h.escala).toContain((((a - h.tom) % 12) + 12) % 12);
        expect(Math.abs(a - n)).toBeLessThanOrEqual(2);
      }
  });
  it('os acertos seguidos sobem sempre, em altura confortável', () => {
    for (const h of todas) {
      const notas = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => notaDoAcerto(h, n));
      expect([...notas].sort((a, b) => a - b)).toEqual(notas);
      expect(new Set(notas).size).toBe(8);
      expect(notas[0]).toBeGreaterThanOrEqual(64);
      expect(notas[7]).toBeLessThan(105);
      for (const n of notas) expect(afinar(h, n)).toBe(n);
    }
  });
  it('sequência fora do comum não estraga a nota', () => {
    expect(notaDoAcerto(todas[0], 0)).toBe(notaDoAcerto(todas[0], 1));
    expect(notaDoAcerto(todas[0], 40)).toBe(notaDoAcerto(todas[0], 8));
  });
});
