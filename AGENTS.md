# AGENTS.md — Guia de Desenvolvimento do VittaMarq

## Contexto do Projeto

O **VittaMarq** é uma plataforma SaaS B2B multi-tenant para pequenas empresas de serviços e comércio, inicialmente centrada em **CRM** e **gestão financeira gerencial**. Não é um ERP fiscal ou contábil certificado.

## Referência Arquitetural Oficial

Consulte sempre a documentação oficial antes de implementar ou alterar qualquer comportamento:

- [README.md](README.md) — Visão geral, escopo, stack, pré-requisitos e roadmap.
- [docs/README.md](docs/README.md) — Índice da documentação técnica.
- [docs/architecture.md](docs/architecture.md) — Monólito modular, fluxo multi-tenant, modelo relacional, RLS e API `/api/v1`.
- [docs/security.md](docs/security.md) — Matriz de ameaças, autenticação, RBAC, integridade de dados e testes.
- [docs/runbooks.md](docs/runbooks.md) — Ambientes, CI/CD, observabilidade e runbooks operacionais.
- [docs/adr/README.md](docs/adr/README.md) — Decisões arquiteturais ([ADR-001](docs/adr/ADR-001-modular-monolith.md) a [ADR-005](docs/adr/ADR-005-simulated-billing-mvp.md)).

## Versões do Ambiente

- **Node.js:** `24.x` LTS (`>=24.0.0 <25.0.0`, `.nvmrc`)
- **pnpm:** `12.x` (`pnpm@12.29.0` fixado em `packageManager` no `package.json`, gerenciado via Corepack)
- **Git:** `>= 2.40`
- **Windows (rede corporativa com Root CA do sistema):** usar `NODE_OPTIONS=--use-system-ca` ao executar `corepack` ou `pnpm` para confiar nos certificados do sistema sem desabilitar TLS.

## Regras Arquiteturais e de Segurança Inegociáveis

- **Monólito modular + worker separado (`ADR-001`):** API NestJS em `apps/api` com módulos por domínio e worker BullMQ separado em `apps/worker`; não criar microserviços no MVP.
- **PostgreSQL compartilhado com RLS (`ADR-002`):** toda tabela de negócio usa `tenant_id`, FKs compostas e `ENABLE` / `FORCE ROW LEVEL SECURITY` com role de runtime sem `BYPASSRLS`, aplicando `set_config('app.tenant_id', tenantId, true)` parametrizado na mesma transação.
- **Dinheiro em centavos inteiros (`ADR-003`):** representar valores monetários sempre como inteiros em centavos (`amount_cents`), moeda `BRL` no MVP; nunca usar `float`.
- **Outbox transacional e workers idempotentes (`ADR-004`):** gravar `outbox_events` na mesma transação de negócio; consumidores devem ser idempotentes (*at-least-once delivery*) e revalidar o contexto do tenant.
- **Planos simulados no MVP (`ADR-005`):** aplicar *entitlements* e limites no servidor; cobrança real fica para V1 após sandbox.
- **Autorização e sessão:** validar RBAC e `membership` ativo no servidor em toda requisição; nunca confiar em `role`, `tenantId` ou slug enviados pelo cliente; nunca armazenar tokens sensíveis em `localStorage`.

## Regras de Desenvolvimento e Git

- **Configurações compartilhadas:** TypeScript estrito, ESLint (Flat Config), Prettier e EditorConfig estão centralizados em `packages/config` (`@vittamarq/config`) e na raiz; novos pacotes e apps devem estendê-los em vez de duplicar configurações.
- **Fluxo Git:** usar branches curtas (`feat/...`, `fix/...`, `test/...`) e Conventional Commits.
- **Sigilo e higiene:** nunca versionar `.env`, credenciais, dados pessoais reais ou os arquivos locais `/01-VISAO-E-PRODUTO.md` a `/05-ROADMAP-E-EXECUCAO.md`.
- **Precisão:** não anunciar cobertura de testes, benchmarks ou recursos não implementados; qualquer mudança arquitetural exige justificativa e atualização dos docs/ADRs.
