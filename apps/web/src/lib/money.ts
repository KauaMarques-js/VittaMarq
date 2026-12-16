const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function assertIntegerCents(value: number): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError('Monetary values must be represented as safe integer cents (ADR-003).');
  }
}

export function formatCentsBRL(amountCents: number, options: { showSign?: boolean } = {}): string {
  assertIntegerCents(amountCents);

  const isNegative = amountCents < 0;
  const absCents = Math.abs(amountCents);
  const formattedAbsolute = brlFormatter.format(absCents / 100);

  if (isNegative) {
    return `-${formattedAbsolute}`;
  }

  if (options.showSign && amountCents > 0) {
    return `+${formattedAbsolute}`;
  }

  return formattedAbsolute;
}

export function sumCents(values: readonly number[]): number {
  let total = 0;

  for (const value of values) {
    assertIntegerCents(value);
    total += value;
    assertIntegerCents(total);
  }

  return total;
}

export function formatCivilDateBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    throw new RangeError('Expected civil date in YYYY-MM-DD format.');
  }

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
