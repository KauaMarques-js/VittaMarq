# Arquitetura Técnica e Modelo de Dados — VittaMarq

## 1. Decisão Arquitetural

O VittaMarq adota um **monólito modular em NestJS** com **worker separado (BullMQ)** em um monorepo TypeScript, apoiado por **PostgreSQL compartilhado com `tenant_id` e Row-Level Security (RLS)**.

Microserviços são evitados no MVP para reduzir complexidade operacional e manter fronteiras de domínio claras dentro do mesmo processo, permitindo evolução futura baseada em evidências reais de carga.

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

## 2. Contexto Multi-tenant

O isolamento entre organizações é garantido por um fluxo obrigatório em cada requisição e job:

1. Autenticar a sessão e verificar se o usuário está ativo.
2. Resolver a organização pelo slug ou ID solicitado e consultar o `membership` ativo via mecanismo restrito de autorização.
3. Calcular as permissões no backend; nunca confiar em `role` ou `tenantId` fornecidos pelo cliente (inclusive o slug da URL é apenas identificador de navegação, não prova de autorização).
4. Iniciar transação no PostgreSQL usando uma role de aplicação sem `BYPASSRLS` e não proprietária das tabelas.
5. Definir o contexto da sessão de banco via `set_config('app.tenant_id', tenantId, true)` parametrizado, dentro da mesma transação Prisma.
6. Executar as queries e realizar commit usando o mesmo cliente transacional. Sem contexto válido, o acesso é negado.

### Separação de Roles e Jobs

- Separar explicitamente roles de banco para **migrations**, **autorização** e **aplicação (runtime)**.
- O acesso a `memberships` durante autenticação e onboarding utiliza política explícita e restrita, sem liberar consultas gerais entre tenants.
- Jobs no worker revalidam a organização e aplicam a mesma disciplina transacional; o contexto de sessão nunca deve vazar pelo pool de conexões.

## 3. Modelo Relacional

| Entidade | Campos principais | Restrições |
|---|---|---|
| `users` | `id`, `email`, `password_hash`, `status` | E-mail normalizado e único |
| `tenants` | `id`, `slug`, `name`, `timezone`, `currency`, `status` | `slug` único |
| `memberships` | `tenant_id`, `user_id`, `role`, `status` | PK composta |
| `invitations` | `tenant_id`, `id`, `email`, `role`, `token_hash`, `expires_at` | `token_hash` único |
| `customers` | `tenant_id`, `id`, `name`, `email`, `archived_at` | PK composta |
| `opportunities` | `tenant_id`, `id`, `customer_id`, `owner_user_id`, `stage`, `amount_cents` | FKs compostas |
| `categories` | `tenant_id`, `id`, `name`, `kind` | Nome único por tipo e tenant |
| `transactions` | `tenant_id`, `id`, `category_id`, `kind`, `amount_cents`, `status`, `due_date`, `settled_at` | Valor positivo; FKs compostas |
| `audit_events` | `tenant_id`, `id`, `actor_id`, `action`, `target_type`, `target_id`, `occurred_at` | Append-only via role restrita |
| `plans` | `id`, `code`, `member_limit`, `entitlements` | Catálogo global |
| `subscriptions` | `tenant_id`, `plan_id`, `status`, `provider_ref` | Uma assinatura corrente por tenant |
| `outbox_events` | `tenant_id`, `id`, `type`, `payload`, `status`, `created_at` | Idempotência por evento |
| `sessions` | `id`, `user_id`, `token_hash`, `expires_at`, `revoked_at` | `token_hash` único |

```mermaid
erDiagram
 USERS ||--o{ MEMBERSHIPS : belongs
 TENANTS ||--o{ MEMBERSHIPS : contains
 TENANTS ||--o{ INVITATIONS : issues
 TENANTS ||--o{ CUSTOMERS : owns
 CUSTOMERS ||--o{ OPPORTUNITIES : has
 TENANTS ||--o{ CATEGORIES : defines
 CATEGORIES ||--o{ TRANSACTIONS : classifies
 TENANTS ||--o{ AUDIT_EVENTS : records
 TENANTS ||--o| SUBSCRIPTIONS : subscribes
 PLANS ||--o{ SUBSCRIPTIONS : defines
 TENANTS ||--o{ OUTBOX_EVENTS : emits
 USERS ||--o{ SESSIONS : authenticates
```

### Exemplo Ilustrativo de Isolamento SQL (RLS)

```sql
CREATE TABLE customers (
 tenant_id uuid NOT NULL REFERENCES tenants(id),
 id uuid NOT NULL,
 name text NOT NULL,
 PRIMARY KEY (tenant_id, id)
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_scope ON customers TO app_runtime
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
```

> [!IMPORTANT]
> Este fragmento é ilustrativo (pressupõe a tabela `tenants` e a role `app_runtime` existentes). A política deve ser aplicada a todas as tabelas de negócio — incluindo auditoria, outbox e assinaturas — ajustando privilégios por operação. Chaves estrangeiras compostas impedem relacionamentos cruzados entre tenants. O contexto definido por código confiável não substitui queries parametrizadas contra SQL injection.

## 4. API REST Inicial (`/api/v1`)

As rotas no escopo da organização utilizam o prefixo `/api/v1/tenants/{tenantId}`:

| Método | Caminho relativo ao tenant | Objetivo |
|---|---|---|
| `GET` | `/dashboard` | Indicadores autorizados |
| `GET` / `POST` | `/customers` | Listar / criar clientes |
| `GET` / `PATCH` | `/customers/{id}` | Consultar / editar cliente |
| `POST` | `/customers/{id}/archive` | Arquivar cliente |
| `GET` / `POST` | `/opportunities` | Pipeline comercial |
| `PATCH` | `/opportunities/{id}/stage` | Mudar etapa da oportunidade |
| `GET` / `POST` | `/transactions` | Movimentações financeiras |
| `POST` | `/transactions/{id}/settle` | Liquidar lançamento |
| `POST` | `/transactions/{id}/reverse` | Estornar lançamento |
| `GET` / `POST` | `/invitations` | Gerenciar convites |
| `GET` / `PATCH` | `/members/{userId}` | Membros e papéis |
| `GET` | `/audit` | Eventos de auditoria paginados |
| `GET` | `/subscription` | Plano atual |
| `POST` | `/exports` | Solicitar exportação CSV |

### Rotas Globais

- `/api/v1/auth/register`
- `/api/v1/auth/login`
- `/api/v1/auth/refresh`
- `/api/v1/auth/logout`
- `/api/v1/tenants` (`GET` / `POST`)
- `/api/v1/invitations/accept`

Todas as rotas devem validar DTOs, limitar paginação e retornar erros padronizados com `request_id`. Operações financeiras e webhooks exigem cabeçalho `Idempotency-Key` armazenado por tenant e operação.

## 5. Eventos e Processamento Assíncrono

- **Outbox transacional:** O registro em `outbox_events` ocorre na mesma transação da mudança de negócio.
- **Publicação e consumo:** Um dispatcher com acesso restrito publica os eventos na fila (Redis/BullMQ) usando ID estável. O worker consome de forma idempotente, com *retry* exponencial e fila de falhas.
- **Garantia de entrega:** Entrega *at-least-once* (pelo menos uma vez); não prometer *exactly-once*.
- **Eventos iniciais:** `tenant.created`, `member.invited`, `opportunity.won`, `transaction.settled`, `export.requested`.
- **Cache:** Quando utilizado, usar prefixo com `tenant_id` e permissões aplicáveis, invalidando após commit.
- **Tempo real (V1):** WebSockets previstos apenas após o MVP, com autorização de inscrição e revalidação de membership.

## 6. Estrutura Planejada do Monorepo

```text
vittamarq/
  apps/web/
  apps/api/
  apps/worker/
  packages/database/
  packages/contracts/
  packages/ui/
  packages/config/
  infrastructure/
  docs/
  tests/e2e/
  tests/load/
  .github/workflows/
  compose.yaml
  .env.example
  README.md
```
