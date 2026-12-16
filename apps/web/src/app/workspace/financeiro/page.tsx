import { RotateCcw } from 'lucide-react';
import type { Metadata } from 'next';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCentsBRL, formatCivilDateBR, sumCents } from '@/lib/money';
import {
  PROTOTYPE_CATEGORIES,
  PROTOTYPE_TRANSACTIONS,
  type TransactionStatus,
} from '@/lib/prototype-data';

export const metadata: Metadata = {
  title: 'Financeiro',
};

const STATUS_BADGE: Record<TransactionStatus, { label: string; variant: BadgeVariant }> = {
  LIQUIDADO: { label: 'Liquidado', variant: 'success' },
  PENDENTE: { label: 'Pendente', variant: 'warning' },
  CANCELADO: { label: 'Cancelado', variant: 'neutral' },
};

const CATEGORY_SERIES_CLASSES = [
  'bg-data-3',
  'bg-data-2',
  'bg-data-1',
  'bg-data-5',
  'bg-data-4',
] as const;

export default function WorkspaceFinancePage() {
  const settledIncomeCents = sumCents(
    PROTOTYPE_TRANSACTIONS.filter((tx) => tx.kind === 'RECEITA' && tx.status === 'LIQUIDADO').map(
      (tx) => tx.amountCents,
    ),
  );
  const settledExpenseCents = sumCents(
    PROTOTYPE_TRANSACTIONS.filter((tx) => tx.kind === 'DESPESA' && tx.status === 'LIQUIDADO').map(
      (tx) => tx.amountCents,
    ),
  );
  const pendingIncomeCents = sumCents(
    PROTOTYPE_TRANSACTIONS.filter((tx) => tx.kind === 'RECEITA' && tx.status === 'PENDENTE').map(
      (tx) => tx.amountCents,
    ),
  );
  const netBalanceCents = settledIncomeCents - settledExpenseCents;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Financeiro Gerencial</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Receitas, despesas e categorias em centavos inteiros (ADR-003) — visão demonstrativa.
        </p>
      </div>

      <section aria-label="Resumo financeiro" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="space-y-1.5 py-4">
            <p className="text-xs font-medium text-ink-muted">Receitas Liquidadas</p>
            <p className="tabular-money text-xl font-semibold text-success">
              {formatCentsBRL(settledIncomeCents, { showSign: true })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1.5 py-4">
            <p className="text-xs font-medium text-ink-muted">Despesas Liquidadas</p>
            <p className="tabular-money text-xl font-semibold text-danger">
              {formatCentsBRL(-settledExpenseCents)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1.5 py-4">
            <p className="text-xs font-medium text-ink-muted">A Receber (Pendente)</p>
            <p className="tabular-money text-xl font-semibold text-warning">
              {formatCentsBRL(pendingIncomeCents)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1.5 py-4">
            <p className="text-xs font-medium text-ink-muted">Saldo Gerencial</p>
            <p className="tabular-money text-xl font-semibold text-ink">
              {formatCentsBRL(netBalanceCents)}
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="rounded-xl border border-brand-border bg-brand-soft px-4 py-3 text-xs leading-relaxed text-ink">
        <div className="flex items-start gap-2.5">
          <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <p>
            <strong className="font-semibold">Regra de integridade financeira:</strong> lançamentos
            liquidados preservam histórico imutável. Ajustes ocorrem mediante registro de{' '}
            <strong className="font-semibold">estorno</strong> e criação de novo lançamento (como
            ilustrado no lançamento <span className="font-mono">#tx-106</span>).
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Livro de Lançamentos</CardTitle>
            <CardDescription>
              Vencimentos em data civil (DD/MM/AAAA) e valores em moeda BRL.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-canvas text-xs font-medium text-ink-subtle">
                    <th className="px-5 py-2.5 font-medium">Lançamento</th>
                    <th className="px-3 py-2.5 font-medium">Vencimento</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {PROTOTYPE_TRANSACTIONS.map((tx) => {
                    const signedCents = tx.kind === 'RECEITA' ? tx.amountCents : -tx.amountCents;
                    const statusInfo = STATUS_BADGE[tx.status];

                    return (
                      <tr key={tx.id} className="hover:bg-canvas/70">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-ink-subtle">#{tx.id}</span>
                            <p className="font-medium text-ink">{tx.description}</p>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            {tx.category}
                            {tx.note ? ` · ${tx.note}` : ''}
                          </p>
                        </td>
                        <td className="tabular-money px-3 py-3 text-xs text-ink-muted whitespace-nowrap">
                          {formatCivilDateBR(tx.dueDate)}
                        </td>
                        <td className="px-3 py-3">
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </td>
                        <td
                          className={
                            tx.status === 'CANCELADO'
                              ? 'tabular-money px-5 py-3 text-right font-medium whitespace-nowrap text-ink-subtle line-through'
                              : tx.kind === 'RECEITA'
                                ? 'tabular-money px-5 py-3 text-right font-medium whitespace-nowrap text-success'
                                : 'tabular-money px-5 py-3 text-right font-medium whitespace-nowrap text-danger'
                          }
                        >
                          {formatCentsBRL(signedCents, { showSign: true })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Categorias</CardTitle>
            <CardDescription>Total liquidado por categoria no período</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {PROTOTYPE_CATEGORIES.map((category, index) => {
              const dotClass =
                CATEGORY_SERIES_CLASSES[index % CATEGORY_SERIES_CLASSES.length] ?? 'bg-data-1';

              return (
                <div
                  key={category.name}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-canvas px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">{category.name}</p>
                      <p className="text-[11px] text-ink-subtle">
                        {category.kind === 'RECEITA' ? 'Receita' : 'Despesa'} ·{' '}
                        {category.entriesCount}{' '}
                        {category.entriesCount === 1 ? 'registro' : 'registros'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={
                      category.kind === 'RECEITA'
                        ? 'tabular-money text-xs font-semibold whitespace-nowrap text-success'
                        : 'tabular-money text-xs font-semibold whitespace-nowrap text-danger'
                    }
                  >
                    {formatCentsBRL(
                      category.kind === 'RECEITA' ? category.settledCents : -category.settledCents,
                      { showSign: true },
                    )}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
