import type { Metadata } from 'next';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CustomersDirectory } from '@/components/workspace/customers-directory';
import { formatCentsBRL, formatCivilDateBR } from '@/lib/money';
import {
  PROTOTYPE_CUSTOMERS,
  PROTOTYPE_OPPORTUNITIES,
  type OpportunityStage,
} from '@/lib/prototype-data';

export const metadata: Metadata = {
  title: 'Clientes (CRM)',
};

const STAGE_BADGE: Record<OpportunityStage, { label: string; variant: BadgeVariant }> = {
  NOVA: { label: 'Nova', variant: 'neutral' },
  QUALIFICADA: { label: 'Qualificada', variant: 'brand' },
  PROPOSTA: { label: 'Proposta', variant: 'warning' },
  GANHA: { label: 'Ganha', variant: 'success' },
  PERDIDA: { label: 'Perdida', variant: 'danger' },
};

export default function WorkspaceCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Clientes (CRM)</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Cadastro de clientes e pipeline comercial do workspace (protótipo somente leitura).
        </p>
      </div>

      <CustomersDirectory customers={PROTOTYPE_CUSTOMERS} />

      <Card>
        <CardHeader>
          <CardTitle>Oportunidades no Pipeline</CardTitle>
          <CardDescription>
            Etapas oficiais do fluxo comercial: Nova → Qualificada → Proposta → Ganha / Perdida.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas text-xs font-medium text-ink-subtle">
                  <th className="px-5 py-2.5 font-medium">Oportunidade</th>
                  <th className="px-3 py-2.5 font-medium">Etapa</th>
                  <th className="px-3 py-2.5 font-medium">Responsável</th>
                  <th className="px-3 py-2.5 font-medium">Previsão</th>
                  <th className="px-5 py-2.5 text-right font-medium">Valor Estimado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PROTOTYPE_OPPORTUNITIES.map((opp) => {
                  const stageInfo = STAGE_BADGE[opp.stage];
                  return (
                    <tr key={opp.id} className="hover:bg-canvas/70">
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink">{opp.title}</p>
                        <p className="text-xs text-ink-subtle">{opp.customerName}</p>
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant={stageInfo.variant}>{stageInfo.label}</Badge>
                      </td>
                      <td className="px-3 py-3 text-ink-muted">{opp.ownerName}</td>
                      <td className="tabular-money px-3 py-3 text-xs text-ink-muted whitespace-nowrap">
                        {formatCivilDateBR(opp.expectedCloseDate)}
                      </td>
                      <td className="tabular-money px-5 py-3 text-right font-medium text-ink whitespace-nowrap">
                        {formatCentsBRL(opp.amountCents)}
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
  );
}
