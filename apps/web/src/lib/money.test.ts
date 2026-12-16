import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatCentsBRL, formatCivilDateBR, sumCents } from './money.ts';

describe('Monetary formatting and integer-cents helpers (ADR-003)', () => {
  it('formats zero, positive, and negative integer cents in BRL', () => {
    assert.equal(formatCentsBRL(0).replace(/\u00a0/g, ' '), 'R$ 0,00');
    assert.equal(formatCentsBRL(1_342_500).replace(/\u00a0/g, ' '), 'R$ 13.425,00');
    assert.equal(formatCentsBRL(-418_500).replace(/\u00a0/g, ' '), '-R$ 4.185,00');
    assert.equal(
      formatCentsBRL(950_000, { showSign: true }).replace(/\u00a0/g, ' '),
      '+R$ 9.500,00',
    );
    assert.equal(formatCentsBRL(0, { showSign: true }).replace(/\u00a0/g, ' '), 'R$ 0,00');
  });

  it('rejects non-integer floating-point or non-finite values', () => {
    assert.throws(() => formatCentsBRL(10.5), RangeError);
    assert.throws(() => formatCentsBRL(Number.NaN), RangeError);
    assert.throws(() => formatCentsBRL(Number.POSITIVE_INFINITY), RangeError);
  });

  it('sums integer cents accurately and rejects non-integer items', () => {
    assert.equal(sumCents([950_000, 1_120_000, -418_500]), 1_651_500);
    assert.equal(sumCents([]), 0);
    assert.throws(() => sumCents([100, 0.25]), RangeError);
  });

  it('formats civil dates from YYYY-MM-DD to DD/MM/YYYY and rejects invalid inputs', () => {
    assert.equal(formatCivilDateBR('2026-12-16'), '16/12/2026');
    assert.throws(() => formatCivilDateBR('16/12/2026'), RangeError);
    assert.throws(() => formatCivilDateBR('2026-12-16T00:00:00Z'), RangeError);
  });
});
