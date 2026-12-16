# VittaMarq — Multi-tenant Business Operating Platform

Plataforma SaaS B2B modular para pequenas empresas de serviços e comércio, centrada em **CRM** e **gestão financeira gerencial** em workspaces isolados por organização. Não é um ERP fiscal ou contábil certificado.

## Estado Atual

O repositório encontra-se na **Sprint 01 — Foundation**.

- **Implementado:**
  - Monorepo `pnpm` com versões de ferramentas fixadas (`.nvmrc`, `.npmrc`, `packageManager`).
  - Pacote compartilhado `@vittamarq/config` (`packages/config`) com TypeScript estrito, ESLint (Flat Config), Prettier e EditorConfig.
  - Aplicação frontend `@vittamarq/web` (`apps/web`) com Next.js (App Router), React, TypeScript, Tailwind CSS v4, identidade visual oficial documentada em [docs/design-system.md](docs/design-system.md) (sidebar escura *slate-navy* `#141B29`, canvas claro editorial `#F5F6F8`, ação primária `#1E3A5F` e paleta de dados sóbria), tipografia (`Plus Jakarta Sans` + `JetBrains Mono`), `lucide-react`, componentes base em `src/components/ui/` e protótipo navegável estático (`/`, `/workspace`, `/workspace/clientes`, `/workspace/financeiro`) com dados sintéticos e formatação monetária em centavos inteiros (`BRL`).
  - Aplicação backend `@vittamarq/api` (`apps/api`) inicializada com NestJS (`HOST=127.0.0.1`, `PORT=3001` por padrão), prefixo `/api/v1` preparado, endpoints `GET /health/live` e `GET /health/ready`, encerramento gracioso e testes Jest/Supertest.
  - Processo worker `@vittamarq/worker` (`apps/worker`) inicializado com BullMQ, configuração segura de conexão Redis (`REDIS_URL` sem expor credenciais), encerramento gracioso, modo explícito *standby* sem Redis e testes unitários.
  - Infraestrutura local Docker (`compose.yaml`) com PostgreSQL `18.7-trixie` e Redis `8.12.1-alpine`, bind exclusivo em `127.0.0.1`, senhas externas obrigatórias, volumes nomeados persistentes, health checks reais e persistência AOF/`noeviction` no Redis.
  - Contrato completo de variáveis de ambiente (`.env.example`) e validação tipada com *fail-fast* sem vazamento de credenciais em `@vittamarq/api`, `@vittamarq/worker` e `@vittamarq/web`, com carregamento local controlado via Node 24 (`util.parseEnv` somente em desenvolvimento, sem sobrescrever variáveis do SO/CI).
  - Pipeline inicial de CI no GitHub Actions (`.github/workflows/ci.yml`) com permissões mínimas (`contents: read`), actions fixadas por SHA de commit de 40 caracteres, `persist-credentials: false`, concorrência controlada e execução de `install --frozen-lockfile`, `format:check`, `lint`, `typecheck`, `test`, `api test:e2e`, `build` e `docker compose --env-file .env.example config --quiet`.
  - Normalização de fins de linha em `.gitattributes` (`* text=auto eol=lf`).
  - Documentação técnica e ADRs (`docs/` e `docs/adr/`).
- **Planejado (MVP):**
  - Validação e encerramento da Sprint 01 (Etapa 1.10).
  - PostgreSQL com Prisma, `tenant_id`, chaves compostas, separação de roles e Row-Level Security (RLS).
  - Autenticação, RBAC, CRM/pipeline, financeiro em centavos inteiros, auditoria, outbox/consumidores BullMQ, exportação CSV e planos simulados no servidor.

## Arquitetura e Stack

Monólito modular em **NestJS** com **worker separado** em monorepo TypeScript, apoiado por **PostgreSQL compartilhado com `tenant_id` e RLS**.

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

- **Stack alvo:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, NestJS, OpenAPI, Prisma, PostgreSQL, Redis, BullMQ, Docker Compose, GitHub Actions, Jest, Playwright, k6 e OpenTelemetry.
- **Isolamento multi-tenant (planejado):** verificação de `membership` ativo, cálculo de RBAC no servidor, `tenant_id` com chave primária/estrangeira composta e `FORCE ROW LEVEL SECURITY` aplicando `set_config('app.tenant_id', tenantId, true)` parametrizado na mesma transação.

Detalhes do modelo relacional, estrutura de diretórios e decisões arquiteturais estão em [docs/architecture.md](docs/architecture.md) e [docs/adr/README.md](docs/adr/README.md).

## Pré-requisitos

| Ferramenta | Versão Requerida | Referência |
|---|---|---|
| **Node.js** | `>=24.0.0 <25.0.0` (`24.x` LTS) | `.nvmrc` |
| **pnpm** | `>=12.0.0 <13.0.0` (`12.x`) | `packageManager: pnpm@12.29.0` (Corepack) |
| **Git** | `>=2.40` | — |
| **Docker Engine + Compose v2** | Estável recente | `compose.yaml` (PostgreSQL e Redis locais) |

> Em ambientes Windows com certificado Root CA corporativo instalado no sistema, defina `NODE_OPTIONS=--use-system-ca` ao executar `corepack` ou `pnpm`.

## Comandos Disponíveis

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm format
pnpm format:check
pnpm test
pnpm build
```

Para o frontend (`@vittamarq/web`):

```bash
pnpm --filter @vittamarq/web dev
pnpm --filter @vittamarq/web build
pnpm --filter @vittamarq/web start
pnpm --filter @vittamarq/web lint
pnpm --filter @vittamarq/web typecheck
pnpm --filter @vittamarq/web test
```

Para o backend (`@vittamarq/api`, `HOST=127.0.0.1` e `PORT=3001` por padrão, ambos configuráveis por variável de ambiente):

```bash
pnpm --filter @vittamarq/api dev
pnpm --filter @vittamarq/api build
pnpm --filter @vittamarq/api start
pnpm --filter @vittamarq/api lint
pnpm --filter @vittamarq/api typecheck
pnpm --filter @vittamarq/api test
pnpm --filter @vittamarq/api test:e2e
```

Para o worker (`@vittamarq/worker`, processo independente; sem `REDIS_URL`, inicia em modo *standby* explícito sem abrir conexão e encerra com código `0`):

```bash
pnpm --filter @vittamarq/worker dev
pnpm --filter @vittamarq/worker build
pnpm --filter @vittamarq/worker start
pnpm --filter @vittamarq/worker lint
pnpm --filter @vittamarq/worker typecheck
pnpm --filter @vittamarq/worker test
```

Para a infraestrutura local (**PostgreSQL** `18.7-trixie` e **Redis** `8.12.1-alpine`, ambos com bind exclusivo em `127.0.0.1`; frontend, API e worker permanecem nativos no host):

```bash
cp .env.example .env
# Edite .env e defina senhas locais fortes para POSTGRES_PASSWORD e REDIS_PASSWORD
docker compose config --quiet
docker compose up -d --wait
docker compose ps
docker compose logs -f postgres redis
```

> **Variáveis Compose vs. Node.js:** o Docker Compose lê `.env` na raiz automaticamente para interpolar `compose.yaml`. Os processos Node.js (`apps/web`, `apps/api` e `apps/worker`) carregam `.env` da raiz apenas em desenvolvimento (`NODE_ENV` ausente ou `development`) via Node 24 (`util.parseEnv`), **sem sobrescrever** variáveis já definidas no SO ou CI; em `test` e `production`, as variáveis devem vir explicitamente do ambiente de execução. No frontend, apenas variáveis públicas com prefixo `NEXT_PUBLIC_` (atualmente `NEXT_PUBLIC_API_URL`) são expostas. Consulte [docs/runbooks.md](docs/runbooks.md) para detalhes de operação, contrato completo, reinicialização, conflitos de portas, testes e diferença entre `stop`, `down` e `down -v`.

## Comandos Planejados (Próximas Etapas)

Os fluxos abaixo dependem da implementação de banco de dados (Prisma/migrations/RLS) e suítes de integração/E2E nas próximas etapas:

```bash
pnpm db:migrate
pnpm db:seed
pnpm test:integration
pnpm test:e2e
```

## Documentação

- [Índice da Documentação](docs/README.md)
- [Arquitetura Técnica e Modelo de Dados](docs/architecture.md)
- [Segurança, RBAC, Testes e Privacidade](docs/security.md)
- [Operação, Observabilidade e Runbooks](docs/runbooks.md)
- [Roadmap, Backlog e Progresso](docs/roadmap.md)
- [Design System e Identidade Visual](docs/design-system.md)
- [Registros de Decisão Arquitetural (ADRs)](docs/adr/README.md)

## Autoria e Licença

- **Autor:** Kauã Marques
- **Licença:** A definir
