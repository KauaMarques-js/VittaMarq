# VittaMarq — Multi-tenant Business Operating Platform

> Uma plataforma. Múltiplas empresas. Cada negócio com sua própria identidade.

> [!NOTE]
> **Status do projeto:** Em fase inicial de fundação e documentação (MVP em construção). Os fluxos, comandos de workspace e integrações descritos abaixo representam a arquitetura e os contratos planejados.

## Visão Geral e Problema

O **VittaMarq** é uma plataforma SaaS B2B modular voltada para pequenas empresas de serviços e comércio, inicialmente centrada em **CRM** e **gestão financeira gerencial**. Não tem como objetivo atuar como ERP fiscal ou contábil certificado.

Pequenas empresas frequentemente operam com planilhas dispersas, permissões informais, pouca rastreabilidade e indicadores inconsistentes. O VittaMarq propõe centralizar clientes, movimentações financeiras, equipe e indicadores em espaços de trabalho (*workspaces*) independentes por organização, sem necessidade de instalar uma aplicação por empresa.

## Escopo por Versão

| MVP | V1 após MVP | Futuro |
|---|---|---|
| Organizações e membros | Cobrança recorrente real (sandbox antes) | Estoque e fornecedores |
| Autenticação e RBAC | Notificações em tempo real | Projetos e Kanban |
| CRM e pipeline | Relatórios agendados | RH e integrações |
| Financeiro gerencial (centavos inteiros) | API pública limitada | Aplicativo móvel |
| Dashboard e auditoria | Console operacional separado | SSO empresarial |
| Planos simulados e limites no servidor | Webhooks e automações | Análises avançadas |

## Arquitetura

Monólito modular em **NestJS** com **worker separado** em monorepo TypeScript, utilizando **PostgreSQL compartilhado com `tenant_id` e Row-Level Security (RLS)**.

```mermaid
flowchart TD
 U[Browser] --> W[Next.js web]
 W --> A[NestJS API]
 A --> P[(PostgreSQL + RLS)]
 A --> R[(Redis)]
 P --> O[Outbox dispatcher]
 O --> R
 R --> J[BullMQ Worker]
 J --> P
 J --> E[Email provider]
 A --> M[Telemetry]
 J --> M
```

### Estrutura Planejada do Monorepo

```text
vittamarq/
  apps/
    web/          # Aplicação Next.js (App Router, Tailwind, shadcn/ui)
    api/          # API REST NestJS (OpenAPI, RBAC, contexto multi-tenant)
    worker/       # Worker BullMQ (processamento assíncrono e outbox)
  packages/
    database/     # Schema, migrations Prisma e políticas RLS
    contracts/    # DTOs, schemas e contratos compartilhados
    ui/           # Design system e componentes compartilhados
    config/       # Configurações compartilhadas (TS, lint, etc.)
  infrastructure/ # Infraestrutura, Docker e scripts operacionais
  docs/           # Documentação técnica e ADRs
  tests/
    e2e/          # Testes end-to-end (Playwright)
    load/         # Testes de carga (k6)
  .github/workflows/
  compose.yaml
  .env.example
  README.md
```

## Stack Tecnológica

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, ícones Lucide
- **Backend & API:** NestJS, OpenAPI, TypeScript
- **Dados & Fila:** PostgreSQL (com RLS), Prisma, Redis, BullMQ
- **Infraestrutura & CI/CD:** Docker Compose, GitHub Actions
- **Qualidade & Observabilidade:** Jest, Playwright, k6, OpenTelemetry

## Isolamento Multi-tenant

A segurança entre organizações combina múltiplas camadas no backend e no banco de dados:

1. **Autenticação e Membership:** Sessão validada e verificação de vínculo ativo (`memberships`) na organização solicitada.
2. **RBAC no servidor:** Permissões calculadas no backend para cada papel (`Owner`, `Admin`, `Financeiro`, `Comercial`, `Viewer`); nunca confiar em papel ou `tenantId` enviado pelo cliente.
3. **PostgreSQL RLS e FKs compostas:** Todas as tabelas de negócio usam `tenant_id` na chave primária/estrangeria composta e políticas de `ROW LEVEL SECURITY` (`FORCE ROW LEVEL SECURITY`) com role de runtime sem `BYPASSRLS`.
4. **Contexto transacional:** O contexto do tenant é aplicado via `set_config('app.tenant_id', tenantId, true)` parametrizado dentro da mesma transação Prisma, evitando vazamento entre conexões do pool.

## Documentação

- [Índice da Documentação](docs/README.md)
- [Arquitetura Técnica e Modelo de Dados](docs/architecture.md)
- [Segurança, RBAC, Testes e Privacidade](docs/security.md)
- [Operação, Observabilidade e Runbooks](docs/runbooks.md)
- [Registros de Decisão Arquitetural (ADRs)](docs/adr/README.md)

## Roadmap (MVP — 8 Semanas Estimadas)

| Semana | Entrega | Gate de Conclusão |
|---|---|---|
| 1 | Monorepo, Docker, ADRs, protótipo, CI inicial | Build local e CI verdes |
| 2 | Autenticação, organizações e memberships | Onboarding e sessões testados |
| 3 | RBAC, RLS, convites, troca de tenant | Suíte A/B negativa passa |
| 4 | CRM e pipeline | CRUD e transições testados |
| 5 | Financeiro e dashboard | Totais e estornos corretos |
| 6 | Planos simulados, auditoria, exportações e outbox | Limites e jobs idempotentes |
| 7 | Segurança, acessibilidade, carga, backup | Gates críticos e restore verificados |
| 8 | Staging, demo, documentação, release | Smoke test e demo utilizável |

## Fluxo Local (Planejado)

> Os comandos abaixo são os **contratos desejados** para o workspace `pnpm` e `Docker Compose` a serem implementados na Semana 1 (ainda não existem scripts no repositório):

```bash
pnpm install
docker compose up -d postgres redis
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Scripts de verificação planejados:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm test:e2e
pnpm build
```

## Autoria e Licença

- **Autor:** Kauã Marques
- **Licença:** A definir
