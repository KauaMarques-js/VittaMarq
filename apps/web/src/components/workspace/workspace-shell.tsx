'use client';

import {
  Building2,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Shield,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { VittaMarqLogo } from '@/components/brand/vittamarq-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { PROTOTYPE_TENANTS, type PrototypeTenant } from '@/lib/prototype-data';

const NAV_ITEMS = [
  { href: '/workspace', label: 'Visão Geral', icon: LayoutDashboard },
  { href: '/workspace/clientes', label: 'Clientes (CRM)', icon: Users },
  { href: '/workspace/financeiro', label: 'Financeiro', icon: Wallet },
] as const;

interface WorkspaceShellProps {
  children: ReactNode;
}

export function WorkspaceShell({ children }: WorkspaceShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<string>(PROTOTYPE_TENANTS[0]!.id);

  const activeTenant: PrototypeTenant =
    PROTOTYPE_TENANTS.find((tenant) => tenant.id === selectedTenantId) ?? PROTOTYPE_TENANTS[0]!;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setTenantMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const usagePercent = Math.min(
    100,
    Math.round((activeTenant.membersUsed / activeTenant.membersLimit) * 100),
  );

  function renderSidebarContent(onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-sidebar-border px-4 py-4">
            <Link href="/" onClick={onNavigate} aria-label="Voltar para a página inicial">
              <VittaMarqLogo tone="dark" />
            </Link>
            {onNavigate ? (
              <button
                type="button"
                onClick={onNavigate}
                aria-label="Fechar menu de navegação"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-muted transition-colors hover:bg-sidebar-elevated hover:text-sidebar-ink lg:hidden"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="px-3">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-semibold tracking-wider text-sidebar-muted uppercase">
                Organização
              </p>
              <span className="inline-flex items-center gap-1 rounded-md border border-accent-warm/30 bg-accent-warm-soft px-1.5 py-0.5 text-[10px] font-medium text-accent-warm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-warm" aria-hidden="true" />
                Workspace Ativo
              </span>
            </div>

            <div className="relative mt-2">
              <button
                type="button"
                onClick={() => setTenantMenuOpen((prev) => !prev)}
                aria-expanded={tenantMenuOpen}
                aria-haspopup="listbox"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-sidebar-border bg-sidebar-elevated px-3 py-2.5 text-left transition-colors hover:border-sidebar-muted/50"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-sidebar-border bg-sidebar text-xs font-semibold text-sidebar-ink">
                    {activeTenant.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-sidebar-ink">
                      {activeTenant.name}
                    </span>
                    <span className="block truncate font-mono text-[11px] text-sidebar-muted">
                      /{activeTenant.slug}
                    </span>
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-sidebar-muted transition-transform',
                    tenantMenuOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>

              {tenantMenuOpen ? (
                <div
                  role="listbox"
                  aria-label="Alternar organização de demonstração"
                  className="mt-1.5 rounded-lg border border-sidebar-border bg-sidebar-elevated p-1.5"
                >
                  {PROTOTYPE_TENANTS.map((tenant) => {
                    const isSelected = tenant.id === activeTenant.id;
                    return (
                      <button
                        key={tenant.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelectedTenantId(tenant.id);
                          setTenantMenuOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                          isSelected
                            ? 'bg-sidebar font-semibold text-sidebar-ink'
                            : 'text-sidebar-muted hover:bg-sidebar/60 hover:text-sidebar-ink',
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block truncate">{tenant.name}</span>
                          <span className="block truncate font-mono text-[10px] text-sidebar-muted">
                            {tenant.role} · /{tenant.slug}
                          </span>
                        </span>
                        <Building2
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            isSelected ? 'text-accent-warm' : 'text-sidebar-muted',
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                  <p className="mt-1 border-t border-sidebar-border px-2 pt-1.5 text-[10px] text-sidebar-muted">
                    Seletor visual do protótipo (sem persistência).
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <nav aria-label="Navegação do workspace" className="px-3">
            <p className="px-1 text-[11px] font-semibold tracking-wider text-sidebar-muted uppercase">
              Operação
            </p>
            <ul className="mt-2 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === '/workspace'
                    ? pathname === '/workspace'
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'border-sidebar-border bg-sidebar-elevated text-sidebar-ink'
                          : 'border-transparent text-sidebar-muted hover:bg-sidebar-elevated/60 hover:text-sidebar-ink',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-sidebar-ink' : 'text-sidebar-muted',
                        )}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="border-t border-sidebar-border p-3">
          <div className="rounded-lg border border-sidebar-border bg-sidebar-elevated p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sidebar-ink">
                {activeTenant.planName}
              </span>
              <span className="rounded-md border border-sidebar-border bg-sidebar px-2 py-0.5 text-[11px] font-medium text-sidebar-muted">
                {activeTenant.role}
              </span>
            </div>
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[11px] text-sidebar-muted">
                <span>Membros e convites</span>
                <span className="tabular-money font-medium text-sidebar-ink">
                  {activeTenant.membersUsed}/{activeTenant.membersLimit}
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-sidebar-border"
                role="progressbar"
                aria-valuenow={activeTenant.membersUsed}
                aria-valuemin={0}
                aria-valuemax={activeTenant.membersLimit}
                aria-label="Uso simulado de limite de membros"
              >
                <div
                  className="h-full rounded-full bg-accent-warm transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-sidebar-muted">
              Plano simulado no MVP (ADR-005). Limites validados no servidor em etapas futuras.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      <aside
        aria-label="Barra lateral do workspace"
        className="sidebar-surface hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-sidebar-border lg:bg-sidebar lg:text-sidebar-ink"
      >
        {renderSidebarContent()}
      </aside>

      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação do workspace"
        >
          <div
            className="fixed inset-0 bg-ink/50"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="sidebar-surface relative z-50 flex w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-ink">
            {renderSidebarContent(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Abrir menu de navegação"
              className="h-8 w-8 p-0 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Shield className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
              <span className="truncate font-medium text-ink">{activeTenant.name}</span>
              <span className="hidden text-ink-muted sm:inline">·</span>
              <span className="hidden text-ink-muted sm:inline">{activeTenant.segment}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant="warning">Protótipo · Dados sintéticos</Badge>
            <Link
              href="/"
              className="hidden text-xs font-medium text-ink-muted hover:text-ink sm:inline"
            >
              Início
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
