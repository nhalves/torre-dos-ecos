import { describe, expect, it } from 'vitest';
import { ATRASO_MAX_S, medirAtraso } from './atraso';

const toques = (atraso: number, erros = [0.02, -0.03, 0.01, -0.02, 0.03, 0, -0.01, 0.02]) => erros.map((e, i) => 10 + (i + 1) * 0.75 + atraso + e);

describe('atraso do fone', () => {
  it('mede o atraso de quem acompanha a batida', () => {
    for (const a of [0.12, 0.2, 0.32, 0.45]) expect(medirAtraso(toques(a), 10, 0.75)).toBeCloseTo(a, 1);
  });
  it('sem atraso, ou adiantado pela mão, não ajusta nada', () => {
    expect(medirAtraso(toques(0), 10, 0.75)).toBe(0);
    expect(medirAtraso(toques(-0.05), 10, 0.75)).toBe(0);
  });
  it('não passa do limite', () => {
    expect(medirAtraso(toques(0.6), 10, 0.75)).toBe(ATRASO_MAX_S);
  });
  it('toques espalhados ou poucos pedem outra tentativa', () => {
    expect(medirAtraso([10, 10.3, 11.4, 11.9, 12.2, 13.4, 13.6, 14.9], 10, 0.75)).toBeNull();
    expect(medirAtraso(toques(0.2).slice(0, 5), 10, 0.75)).toBeNull();
  });
});
