'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatCentsBRL } from '@/lib/money';
import type { PrototypeCustomer } from '@/lib/prototype-data';

type StatusFilter = 'TODOS' | 'ATIVO' | 'ARQUIVADO';

interface CustomersDirectoryProps {
  customers: readonly PrototypeCustomer[];
}

export function CustomersDirectory({ customers }: CustomersDirectoryProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('TODOS');

  const normalizedQuery = query.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) => {
    const matchesStatus = statusFilter === 'TODOS' || customer.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      customer.name.toLowerCase().includes(normalizedQuery) ||
      customer.segment.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Carteira de Clientes</CardTitle>
          <CardDescription>
            Filtro local sobre dados sintéticos; arquivamento preserva vínculos históricos.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-60">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar cliente ou segmento..."
              aria-label="Buscar cliente ou segmento"
              className="pl-9"
            />
          </div>

          <div
            className="inline-flex rounded-lg border border-border bg-canvas p-0.5"
            role="group"
            aria-label="Filtrar por status"
          >
            {(['TODOS', 'ATIVO', 'ARQUIVADO'] as const).map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className="h-7 border-0 px-2.5 text-xs"
              >
                {status === 'TODOS' ? 'Todos' : status === 'ATIVO' ? 'Ativos' : 'Arquivados'}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-canvas text-xs font-medium text-ink-subtle">
                <th className="px-5 py-2.5 font-medium">Empresa</th>
                <th className="px-3 py-2.5 font-medium">Segmento</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 text-right font-medium">Oportunidades</th>
                <th className="px-5 py-2.5 text-right font-medium">Volume Liquidado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-ink-muted">
                    Nenhum cliente sintético encontrado para o filtro aplicado.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-canvas/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{customer.name}</p>
                      <p className="font-mono text-xs text-ink-subtle">{customer.contactEmail}</p>
                    </td>
                    <td className="px-3 py-3 text-ink-muted">{customer.segment}</td>
                    <td className="px-3 py-3">
                      <Badge variant={customer.status === 'ATIVO' ? 'success' : 'neutral'}>
                        {customer.status === 'ATIVO' ? 'Ativo' : 'Arquivado'}
                      </Badge>
                    </td>
                    <td className="tabular-money px-3 py-3 text-right text-ink">
                      {customer.openOpportunities}
                    </td>
                    <td className="tabular-money px-5 py-3 text-right font-medium text-ink whitespace-nowrap">
                      {formatCentsBRL(customer.totalSettledCents)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
