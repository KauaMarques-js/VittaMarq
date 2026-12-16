import { ArrowRight, ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCentsBRL, formatCivilDateBR, sumCents } from '@/lib/money';
import {
  PROTOTYPE_OPPORTUNITIES,
  PROTOTYPE_TRANSACTIONS,
  type OpportunityStage,
  type TransactionStatus,
} from '@/lib/prototype-data';

const STAGE_ORDER: readonly OpportunityStage[] = ['NOVA', 'QUALIFICADA', 'PROPOSTA', 'GANHA'];

const STAGE_LABELS: Record<OpportunityStage, string> = {
  NOVA: 'Nova',
  QUALIFICADA: 'Qualificada',
  PROPOSTA: 'Proposta',
  GANHA: 'Ganha',
  PERDIDA: 'Perdida',
};

const STAGE_BAR_CLASS: Record<OpportunityStage, string> = {
  NOVA: 'bg-data-1',
  QUALIFICADA: 'bg-data-3',
  PROPOSTA: 'bg-data-5',
  GANHA: 'bg-data-2',
  PERDIDA: 'bg-data-4',
};

const STATUS_BADGE: Record<TransactionStatus, { label: string; variant: BadgeVariant }> = {
  LIQUIDADO: { label: 'Liquidado', variant: 'success' },
  PENDENTE: { label: 'Pendente', variant: 'warning' },
  CANCELADO: { label: 'Cancelado', variant: 'neutral' },
};

export default function WorkspaceOverviewPage() {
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

  const netBalanceCents = settledIncomeCents - settledExpenseCents;

  const openPipelineOpportunities = PROTOTYPE_OPPORTUNITIES.filter(
    (opp) => opp.stage === 'NOVA' || opp.stage === 'QUALIFICADA' || opp.stage === 'PROPOSTA',
  );
  const openPipelineCents = sumCents(openPipelineOpportunities.map((opp) => opp.amountCents));

  const pipelineByStage = STAGE_ORDER.map((stage) => {
    const items = PROTOTYPE_OPPORTUNITIES.filter((opp) => opp.stage === stage);
    const totalCents = sumCents(items.map((item) => item.amountCents));
    return {
      stage,
      label: STAGE_LABELS[stage],
      count: items.length,
      totalCents,
    };
  });

  const maxStageCents = Math.max(1, ...pipelineByStage.map((item) => item.totalCents));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Visão Geral</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Resumo gerencial de dezembro/2026 com valores em centavos inteiros (BRL).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/workspace/clientes"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
          >
            Ir para CRM
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="text-border-strong" aria-hidden="true">
            |
          </span>
          <Link
            href="/workspace/financeiro"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
          >
            Ir para Financeiro
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section
        aria-label="Indicadores financeiros e comerciais"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-muted">Receitas Liquidadas</p>
              <TrendingUp className="h-4 w-4 text-success" aria-hidden="true" />
            </div>
            <p className="tabular-money text-2xl font-semibold text-ink">
              {formatCentsBRL(settledIncomeCents)}
            </p>
            <p className="text-xs text-ink-subtle">2 lançamentos liquidados no mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-muted">Despesas Liquidadas</p>
              <TrendingDown className="h-4 w-4 text-danger" aria-hidden="true" />
            </div>
            <p className="tabular-money text-2xl font-semibold text-ink">
              {formatCentsBRL(settledExpenseCents)}
            </p>
            <p className="text-xs text-ink-subtle">Inclui estorno parcial registrado</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-muted">Saldo Gerencial</p>
              <Badge variant={netBalanceCents >= 0 ? 'success' : 'danger'}>
                {netBalanceCents >= 0 ? 'Positivo' : 'Negativo'}
              </Badge>
            </div>
            <p className="tabular-money text-2xl font-semibold text-ink">
              {formatCentsBRL(netBalanceCents)}
            </p>
            <p className="text-xs text-ink-subtle">Base liquidada · moeda BRL</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-muted">Pipeline em Aberto</p>
              <Badge variant="brand">{openPipelineOpportunities.length} ativas</Badge>
            </div>
            <p className="tabular-money text-2xl font-semibold text-ink">
              {formatCentsBRL(openPipelineCents)}
            </p>
            <p className="text-xs text-ink-subtle">Nova, Qualificada e Proposta</p>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Pipeline Comercial</CardTitle>
              <CardDescription>Distribuição por etapa do funil</CardDescription>
            </div>
            <Link
              href="/workspace/clientes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
            >
              Detalhes
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {pipelineByStage.map((item) => {
              const widthPercent = Math.max(8, Math.round((item.totalCents / maxStageCents) * 100));
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">
                      {item.label} <span className="text-ink-subtle">({item.count})</span>
                    </span>
                    <span className="tabular-money font-medium text-ink">
                      {formatCentsBRL(item.totalCents)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className={`h-full rounded-full ${STAGE_BAR_CLASS[item.stage]}`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Movimentações Recentes</CardTitle>
              <CardDescription>Últimos lançamentos gerenciais (dados sintéticos)</CardDescription>
            </div>
            <Link
              href="/workspace/financeiro"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
            >
              Ver livro completo
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-canvas text-xs font-medium text-ink-subtle">
                    <th className="px-5 py-2.5 font-medium">Descrição</th>
                    <th className="px-3 py-2.5 font-medium">Data</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {PROTOTYPE_TRANSACTIONS.slice(0, 5).map((tx) => {
                    const signedCents = tx.kind === 'RECEITA' ? tx.amountCents : -tx.amountCents;
                    const statusInfo = STATUS_BADGE[tx.status];

                    return (
                      <tr key={tx.id} className="hover:bg-canvas/70">
                        <td className="px-5 py-3">
                          <p className="font-medium text-ink">{tx.description}</p>
                          <p className="text-xs text-ink-subtle">{tx.category}</p>
                        </td>
                        <td className="tabular-money px-3 py-3 text-xs text-ink-muted whitespace-nowrap">
                          {formatCivilDateBR(tx.dueDate)}
                        </td>
                        <td className="px-3 py-3">
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </td>
                        <td
                          className={
                            tx.kind === 'RECEITA'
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
      </div>
    </div>
  );
}
