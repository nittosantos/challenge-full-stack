import { describe, it, expect } from 'vitest';
import { formatCurrency } from './format';

describe('formatCurrency', () => {
  it('formata valor inteiro corretamente', () => {
    expect(formatCurrency(10)).toBe('R$ 10,00');
    expect(formatCurrency(0)).toBe('R$ 0,00');
  });

  it('formata valor decimal com vírgula', () => {
    expect(formatCurrency(29.9)).toBe('R$ 29,90');
    expect(formatCurrency(19.99)).toBe('R$ 19,99');
  });

  it('arredonda para duas casas decimais', () => {
    expect(formatCurrency(10.999)).toBe('R$ 11,00');
    expect(formatCurrency(10.001)).toBe('R$ 10,00');
  });

  it('formata valores grandes', () => {
    expect(formatCurrency(1000)).toBe('R$ 1000,00');
    expect(formatCurrency(1234.56)).toBe('R$ 1234,56');
  });

  it('formata valor negativo', () => {
    expect(formatCurrency(-10.5)).toBe('R$ -10,50');
  });

  it('trata NaN retornando string inválida (comportamento nativo)', () => {
    expect(formatCurrency(NaN)).toBe('R$ NaN');
  });
});
