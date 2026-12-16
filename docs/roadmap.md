# Roadmap, Backlog e Progresso — VittaMarq

Este documento consolida o planejamento técnico do **VittaMarq** para o MVP, o backlog priorizado (`VM-001` a `VM-035`), o fluxo de trabalho Git, os critérios de *Definition of Done* e o acompanhamento das entregas da **Sprint 01 — Foundation**.

## 1. Marcos Planejados (MVP)

Cronograma estruturado por marcos incrementais. Cobrança real, WebSockets, estoque e RH permanecem fora do escopo crítico inicial.

| Marco | Entrega | Gate de Conclusão |
|---|---|---|
| **1** | Monorepo, Docker, ADRs, frontend inicial, CI inicial | Build local e CI verdes |
| **2** | Autenticação, organizações e memberships | Onboarding e sessões testados |
| **3** | RBAC, RLS, convites, troca de tenant | Suíte negativa A/B aprovada |
| **4** | CRM e pipeline | CRUD e transições testados |
| **5** | Financeiro e dashboard | Totais e estornos validados |
| **6** | Planos simulados, auditoria, exportações e outbox | Limites e jobs idempotentes |
| **7** | Segurança, acessibilidade, carga, backup | Gates críticos e restore verificados |
| **8** | Staging, demo sintética, documentação, release | Smoke test e ambiente validados |

---

## 2. Progresso da Sprint 01 — Foundation

| Etapa | Escopo | Status | Evidência / Observações |
|---|---|---|---|
| **1.1** | Inicialização do workspace | **Concluída** | Node.js `24.18.0`, pnpm `12.29.0`, Corepack, `pnpm-workspace.yaml`, `.nvmrc`, `.npmrc`, `AGENTS.md`, revisão do `.gitignore`. |
| **1.2** | Configuração base do monorepo | **Concluída** | Pacote `@vittamarq/config` (`packages/config`) com TypeScript `5.9.3` estrito, ESLint `10.17.0` (Flat Config), Prettier `3.10.3` e `.editorconfig`. |
| **1.3** | Inicialização do frontend Next.js | **Concluída** | Aplicação `@vittamarq/web` (`apps/web`) com Next.js `16.5.2` (App Router), React `19.3.1`, Tailwind CSS v4, idioma `pt-BR`, build de produção e validação HTTP local (`200`). |
| **1.4** | Inicialização do backend NestJS | **Concluída** | Aplicação `@vittamarq/api` (`apps/api`) com NestJS `12.7.1`, `HOST=127.0.0.1` e `PORT=3001` por padrão, prefixo `/api/v1` preparado, `GET /health/live` e `GET /health/ready`, shutdown hooks e testes unitários/E2E (Jest + Supertest). |
| **1.5** | Inicialização do worker BullMQ | **Concluída** | Processo `@vittamarq/worker` (`apps/worker`) independente com BullMQ `6.7.15`, configuração de `REDIS_URL` sanitizada, comportamento explícito *standby* sem Redis, encerramento gracioso e testes unitários. |
| **1.6** | Infraestrutura local Docker (`VM-002`) | **Concluída** | `compose.yaml` e `.env.example` mínimo com `postgres:18.7-trixie` (volume em `/var/lib/postgresql`, `UTF8`, `UTC`, `scram-sha-256`) e `redis:8.12.1-alpine` (autenticado, AOF, `noeviction`), bind em `127.0.0.1`, health checks reais, testes de persistência e teste isolado real de BullMQ. |
| **1.7** | Contrato e validação de variáveis de ambiente | **Concluída** | Contrato completo em `.env.example` e validação tipada *fail-fast* (sem eco de segredos) em `@vittamarq/api`, `@vittamarq/worker` e `@vittamarq/web`, com carregamento local controlado via Node 24 (`util.parseEnv` apenas em dev) e testes unitários. |
| **1.8** | Pipeline inicial de CI (`VM-003`) | **Concluída** | Workflow `.github/workflows/ci.yml` em `ubuntu-latest` com permissões mínimas (`contents: read`), actions pinadas por SHA de 40 caracteres, `persist-credentials: false`, cache pnpm, `format:check`, `lint`, `typecheck`, `test`, `api test:e2e`, `build` e validação de `compose.yaml`; `.gitattributes` em `LF`. |
| **1.9** | Protótipo e identidade visual (`VM-004`) | **Concluída** | Design tokens oficiais em Tailwind CSS v4 (`globals.css` + `docs/design-system.md`: sidebar escura *slate-navy* `#141B29`, canvas claro `#F5F6F8`, ação primária `#1E3A5F`, acento quente `#D98A4E` e paleta de dados sóbria), tipografia `Plus Jakarta Sans` + `JetBrains Mono` (`next/font`), logo SVG geométrico (variantes clara/escura), `lucide-react`, primitives em `apps/web/src/components/ui/`, utilitário de centavos inteiros (`money.ts`) com testes unitários e protótipo navegável estático (`/`, `/workspace`, `/workspace/clientes`, `/workspace/financeiro`). |
| **Próximas** | Validação e encerramento da Sprint 01 | **Planejada** | Revisão integrada de encerramento do Marco 1 / Sprint 01 (Etapa 1.10). |

---

## 3. Backlog Priorizado (`VM-001` a `VM-035`)

| Epic | Issues | Prioridade |
|---|---|---|
| **Fundação** | `VM-001` workspace; `VM-002` compose; `VM-003` CI; `VM-004` design tokens | **P0** |
| **Identidade** | `VM-005` users/sessions; `VM-006` signup/login; `VM-007` recuperação | **P0** |
| **Tenancy** | `VM-008` tenants; `VM-009` memberships; `VM-010` RLS; `VM-011` RBAC; `VM-012` convites | **P0** |
| **CRM** | `VM-013` customers; `VM-014` pipeline; `VM-015` filtros | **P0** |
| **Financeiro** | `VM-016` categories; `VM-017` transactions; `VM-018` estorno; `VM-019` dashboard | **P0** |
| **Operação** | `VM-020` entitlements; `VM-021` audit; `VM-022` exports; `VM-023` worker/outbox | **P1** |
| **Qualidade** | `VM-024` E2E; `VM-025` load; `VM-026` restore; `VM-027` accessibility | **P0** |
| **Release** | `VM-028` staging; `VM-029` demo seed; `VM-030` docs; `VM-031` v0.1.0 | **P0** |
| **Evolução** | `VM-032` billing sandbox; `VM-033` webhooks; `VM-034` realtime; `VM-035` console | **P2** |

### Convenções de Prioridade e Dependências

- **P0:** obrigatório para o MVP.
- **P1:** desejável (caso adiado, registrar limitação explicitamente).
- **P2:** evolução posterior (V1+).
- **Cadeia de dependências:** `Identidade` → `Tenancy` → `Módulos de negócio`; `Outbox transacional` antes de `Exportação assíncrona`.

---

## 4. Fluxo Git e Definition of Done

### Fluxo Git

- **Branches curtas:** ex. `feat/tenant-onboarding`, `fix/tenant-cache`, `test/tenant-isolation`.
- **Conventional Commits:** ex. `feat(auth): add organization onboarding`, `test(tenancy): reject cross-tenant customer access`.
- **Pull Requests:** incluir contexto, evidências de validação, riscos e checklist; nunca incluir credenciais, dados pessoais reais ou artefatos pesados.

### Definition of Done (DoD)

- Critérios de aceite implementados com testes positivos e negativos aprovados.
- Permissões (RBAC) e isolamento multi-tenant (RLS / FKs compostas) validados para dados, caches e jobs.
- Interface responsiva, acessível (WCAG 2.2 AA como meta) e com estados de erro tratados.
- Documentação, migrations e variáveis de ambiente (`.env.example`) atualizadas.
- Revisão de segurança e logs estruturados sem dados sensíveis.
- Pipeline de CI verde; evidência de validação e eventuais limitações registradas.

---

## 5. Critérios de Release (`v0.1.0`) e Riscos Técnicos

- **Release `v0.1.0`:** condicionada à aprovação dos gates de qualidade e segurança do MVP, isolamento multi-tenant validado por suíte automatizada e ambiente de demonstração com dados exclusivamente sintéticos.
- **Riscos monitorados:**
  - *Escopo excessivo:* manter CRM e financeiro gerencial como núcleo do MVP.
  - *Erro de isolamento multi-tenant:* bloqueia release até correção e adição de teste negativo.
  - *Licença:* pendente de definição pelo autor (`A definir`).
