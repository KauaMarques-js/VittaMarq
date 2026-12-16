# Roadmap, Backlog e Progresso — VittaMarq

Este documento consolida o planejamento oficial do **VittaMarq** para o MVP, o backlog priorizado (`VM-001` a `VM-035`), o fluxo de trabalho Git, os critérios de *Definition of Done* e o acompanhamento real das entregas da **Sprint 01 — Foundation**.

## 1. Visão do Plano de 8 Semanas (MVP)

Estimativa baseada em desenvolvimento individual e escopo MVP enxuto, ajustável pela disponibilidade e pelos resultados das validações. Cobrança real, WebSockets, estoque e RH permanecem fora do caminho crítico inicial.

| Semana | Entrega | Gate de Conclusão |
|---|---|---|
| **1** | Monorepo, Docker, ADRs, protótipo, CI inicial | Build local e CI verdes |
| **2** | Autenticação, organizações e memberships | Onboarding e sessões testados |
| **3** | RBAC, RLS, convites, troca de tenant | Suíte A/B negativa passa |
| **4** | CRM e pipeline | CRUD e transições testados |
| **5** | Financeiro e dashboard | Totais e estornos corretos |
| **6** | Planos simulados, auditoria, exportações e outbox | Limites e jobs idempotentes |
| **7** | Segurança, acessibilidade, carga, backup | Gates críticos e restore verificados |
| **8** | Staging, demo, documentação, release | Smoke test e demo utilizável |

---

## 2. Progresso da Sprint 01 — Foundation

| Etapa | Escopo | Status | Evidência / Observações |
|---|---|---|---|
| **1.1** | Inicialização do workspace | **Concluída** | Node.js `24.18.0`, pnpm `12.29.0`, Corepack, `pnpm-workspace.yaml`, `.nvmrc`, `.npmrc`, `AGENTS.md`, revisão do `.gitignore`. |
| **1.2** | Configuração base do monorepo | **Concluída** | Pacote `@vittamarq/config` (`packages/config`) com TypeScript `5.9.3` estrito, ESLint `10.17.0` (Flat Config), Prettier `3.10.3` e `.editorconfig`. |
| **1.3** | Inicialização do frontend Next.js | **Concluída** | Aplicação `@vittamarq/web` (`apps/web`) com Next.js `16.5.2` (App Router), React `19.3.1`, Tailwind CSS v4, idioma `pt-BR`, build de produção e validação HTTP local (`200`). |
| **Próximas** | Backend, Worker, Docker e CI inicial | **Planejada** | API NestJS (`apps/api`), worker BullMQ (`apps/worker`), Docker Compose (`postgres` + `redis`), `.env.example` e GitHub Actions. |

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
- Pipeline de CI verde; evidência de demo e eventuais limitações registradas.

---

## 5. Release `v0.1.0`, Riscos e Decisões Pendentes

- **Release `v0.1.0`:** prevista apenas após aprovação de todos os gates do MVP, acompanhada de roteiro de demonstração de 3 minutos (criar organização, cadastrar cliente, lançar receita, alternar tenant, evidenciar bloqueio cruzado em teste automatizado e CI verde).
- **Riscos monitorados:**
  - *Escopo excessivo:* manter CRM e financeiro gerencial como núcleo do MVP.
  - *Erro de isolamento multi-tenant:* bloqueia release até correção e adição de teste negativo.
  - *Custos de infraestrutura:* medir consumo e definir limites claros para ambiente de demo.
  - *Marca e domínio:* verificar disponibilidade e registro antes de adoção comercial.
  - *Licença:* pendente de definição pelo autor (`A definir`).
