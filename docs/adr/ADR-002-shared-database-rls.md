# ADR-002 — Banco Compartilhado com `tenant_id` e PostgreSQL RLS

**Status:** Aceita

## Contexto

O VittaMarq é um SaaS B2B multi-tenant onde cada empresa precisa de isolamento rigoroso de dados, sem provisionar infraestrutura dedicada por cliente no MVP e com possibilidade de um usuário pertencer a múltiplas organizações.

## Alternativas consideradas

- **Banco de dados por tenant:** instância ou database separado por organização.
- **Schema por tenant:** um schema PostgreSQL para cada organização dentro do mesmo banco.
- **Banco compartilhado com `tenant_id`, FKs compostas e Row-Level Security (RLS):** todas as tabelas de negócio compartilham o mesmo schema, particionadas logicamente por `tenant_id` com políticas RLS forçadas no PostgreSQL.

## Decisão

Adotar **PostgreSQL compartilhado com `tenant_id`, chaves primárias/estrangeiras compostas e Row-Level Security (`ENABLE` + `FORCE ROW LEVEL SECURITY`)**, utilizando:
- Role de runtime dedicada sem `BYPASSRLS` e não proprietária das tabelas.
- Contexto aplicado por transação via `set_config('app.tenant_id', tenantId, true)` parametrizado.
- Separação de roles para migrations, autorização e runtime.

## Consequências

- **Positivas:**
  - Migrations únicas e simples de operar.
  - Baixo custo por tenant, ideal para planos Starter/Pro e contas demo.
  - Defesa em profundidade no banco: mesmo falhas em queries da aplicação são barradas pelo RLS e por FKs compostas.
- **Negativas / Trade-offs:**
  - Risco crítico de vazamento caso o contexto transacional ou políticas RLS sejam mal configurados — exige suíte obrigatória de testes negativos A/B com PostgreSQL real.
  - Consultas de autenticação/onboarding exigem política explícita e restrita para `memberships`.

## Gatilhos para revisão

- Requisitos contratuais ou regulatórios de clientes enterprise exigindo isolamento físico dedicado.
- Gargalos de *noisy neighbor* que não possam ser resolvidos com índices, particionamento ou limites por tenant.
