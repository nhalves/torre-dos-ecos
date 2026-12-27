import { describe, expect, it } from 'vitest';
import { formatarNumero, formatarPercentual, formatarTempo } from './format';

describe('formatarNumero', () => {
  it('usa separador de milhar até 999.999', () => {
    expect(formatarNumero(0)).toBe('0');
    expect(formatarNumero(15)).toBe('15');
    expect(formatarNumero(1234)).toBe('1.234');
    expect(formatarNumero(999_999)).toBe('999.999');
    expect(formatarNumero(999_999.9)).toBe('999.999');
  });
  it('mostra uma casa para números pequenos fracionados', () => {
    expect(formatarNumero(0.5)).toBe('0,5');
    expect(formatarNumero(2.25)).toBe('2,2');
  });
  it('usa sufixos depois de um milhão', () => {
    expect(formatarNumero(1_000_000)).toBe('1,00M');
    expect(formatarNumero(1_234_567)).toBe('1,23M');
    expect(formatarNumero(12_345_678)).toBe('12,3M');
    expect(formatarNumero(999_999_999)).toBe('999M');
    expect(formatarNumero(2.5e9)).toBe('2,50B');
    expect(formatarNumero(1e12)).toBe('1,00T');
    expect(formatarNumero(1e15)).toBe('1,00Qa');
    expect(formatarNumero(1e33)).toBe('1,00Dc');
  });
  it('depois de Dc vêm as letras: aa, ab, ac', () => {
    expect(formatarNumero(1.23e45)).toBe('1,23ad');
    expect(formatarNumero(1e36)).toBe('1,00aa');
    expect(formatarNumero(1e39)).toBe('1,00ab');
    expect(formatarNumero(1e300)).toMatch(/^1,00[a-z]{2}$/);
  });
  it('respeita a notação científica escolhida', () => {
    expect(formatarNumero(1_234_567, 'cientifica')).toBe('1,23e6');
    expect(formatarNumero(1234, 'cientifica')).toBe('1.234');
  });
  it('nunca quebra com valores inválidos', () => {
    expect(formatarNumero(NaN)).toBe('0');
    expect(formatarNumero(Infinity)).toBe('∞');
    expect(formatarNumero(-1500)).toBe('-1.500');
  });
});

describe('formatarTempo', () => {
  it('formata segundos, minutos e horas', () => {
    expect(formatarTempo(12)).toBe('12 s');
    expect(formatarTempo(190)).toBe('3 min 10 s');
    expect(formatarTempo(7500)).toBe('2 h 5 min');
    expect(formatarTempo(-5)).toBe('0 s');
    expect(formatarTempo(NaN)).toBe('0 s');
  });
});

describe('formatarPercentual', () => {
  it('formata frações', () => {
    expect(formatarPercentual(0.25)).toBe('25%');
    expect(formatarPercentual(0.125)).toBe('12,5%');
  });
});
