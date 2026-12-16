import { ArrowRight, Building2, Layers, ShieldCheck, Wallet } from 'lucide-react';
import Link from 'next/link';
import { VittaMarqLogo } from '@/components/brand/vittamarq-logo';
import { Badge } from '@/components/ui/badge';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCentsBRL } from '@/lib/money';

const ARCHITECTURE_PILLARS = [
  {
    label: 'Isolamento Multi-tenant',
    value: 'tenant_id + RLS',
    detail: 'Políticas de linha forçadas no PostgreSQL e verificação de vínculo no servidor.',
  },
  {
    label: 'Precisão Financeira',
    value: formatCentsBRL(1_342_500),
    detail: 'Cálculos em centavos inteiros (BRL) com histórico preservado por estorno.',
    mono: true,
  },
  {
    label: 'Controle de Acesso',
    value: '5 papéis RBAC',
    detail: 'Owner, Admin, Financeiro, Comercial e Viewer validados em toda requisição.',
  },
  {
    label: 'Processamento Assíncrono',
    value: 'Outbox + BullMQ',
    detail: 'Eventos gravados na transação de negócio com entrega at-least-once.',
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" aria-label="Página inicial do VittaMarq">
            <VittaMarqLogo />
          </Link>

          <nav aria-label="Navegação principal" className="hidden items-center gap-6 sm:flex">
            <a
              href="#modulos"
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Módulos
            </a>
            <a
              href="#arquitetura"
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Arquitetura
            </a>
          </nav>

          <Link href="/workspace" className={buttonStyles({ variant: 'primary', size: 'md' })}>
            Abrir protótipo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
            <div className="max-w-3xl space-y-6">
              <Badge variant="brand">Sprint 01 · Protótipo Navegável de Interface</Badge>

              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.12]">
                CRM e gestão financeira gerencial em workspaces isolados por empresa.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                O VittaMarq centraliza relacionamento comercial, pipeline de oportunidades e fluxo
                financeiro em centavos inteiros para pequenas empresas de serviços e comércio — com
                foco operacional claro, sem a complexidade de um ERP fiscal ou contábil.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/workspace"
                  className={buttonStyles({ variant: 'primary', size: 'lg' })}
                >
                  Explorar protótipo do workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#modulos" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                  Ver escopo do MVP
                </a>
              </div>
            </div>

            <div
              id="arquitetura"
              className="mt-14 grid gap-4 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-4"
            >
              {ARCHITECTURE_PILLARS.map((pillar) => (
                <div key={pillar.label} className="rounded-xl border border-border bg-canvas p-4">
                  <p className="text-xs font-medium text-ink-subtle">{pillar.label}</p>
                  <p
                    className={
                      'mono' in pillar && pillar.mono
                        ? 'tabular-money mt-1.5 text-lg font-semibold text-ink'
                        : 'mt-1.5 text-lg font-semibold tracking-tight text-ink'
                    }
                  >
                    {pillar.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="modulos" className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                Núcleo do MVP
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                Estrutura projetada para clareza operacional
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink-muted">
              Todas as telas abaixo estão navegáveis no protótipo com dados sintéticos estáticos
              para validar hierarquia, legibilidade e fluxos.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card className="flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <CardTitle>Visão Geral Gerencial</CardTitle>
                  <CardDescription>
                    Indicadores consolidados de caixa, pipeline aberto e movimentações recentes.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-ink-muted">
                  Dashboard desenhado para respeitar permissões RBAC por indicador, com valores em
                  BRL formatados em fonte monoespaçada tabular.
                </CardContent>
              </div>
              <div className="border-t border-border px-5 py-3">
                <Link
                  href="/workspace"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
                >
                  Abrir visão geral
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <CardTitle>Clientes e Pipeline (CRM)</CardTitle>
                  <CardDescription>
                    Base de clientes ativos/arquivados e oportunidades por etapa comercial.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-ink-muted">
                  Transições auditadas entre Nova, Qualificada, Proposta, Ganha e Perdida,
                  preservando vínculos históricos no arquivamento.
                </CardContent>
              </div>
              <div className="border-t border-border px-5 py-3">
                <Link
                  href="/workspace/clientes"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
                >
                  Abrir protótipo de CRM
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <CardTitle>Financeiro Gerencial</CardTitle>
                  <CardDescription>
                    Receitas, despesas, categorias e correções rastreáveis por estorno.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-ink-muted">
                  Lançamentos com status Pendente, Liquidado e Cancelado, sem uso de ponto flutuante
                  e com histórico imutável de liquidações.
                </CardContent>
              </div>
              <div className="border-t border-border px-5 py-3">
                <Link
                  href="/workspace/financeiro"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
                >
                  Abrir protótipo financeiro
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-6 py-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />
            <span>
              VittaMarq — Fundação de Interface (Sprint 01 / Etapa 1.9). Protótipo estático com
              dados sintéticos; autenticação, API e banco ainda não conectados.
            </span>
          </div>
          <span className="font-mono text-[11px] text-ink-subtle">pt-BR · BRL</span>
        </div>
      </footer>
    </div>
  );
}
