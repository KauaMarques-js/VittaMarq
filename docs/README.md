# Documentação Técnica — VittaMarq

Esta pasta reúne a documentação técnica oficial do **VittaMarq**, servindo como referência viva para arquitetura, segurança, operação e decisões de engenharia.

> [!NOTE]
> O projeto encontra-se na fase inicial de fundação e documentação. Os modelos, contratos de API e procedimentos aqui descritos refletem a especificação alvo do MVP.

## Documentos Principais

- [**Arquitetura Técnica e Modelo de Dados**](architecture.md) — Decisão de monólito modular, fluxo de contexto multi-tenant, modelo relacional, fragmento RLS, endpoints `/api/v1`, outbox/worker e layout do monorepo.
- [**Segurança, RBAC, Testes e Privacidade**](security.md) — Matriz de ameaças e controles, autenticação e sessões, matriz RBAC inicial, regras de integridade de dados, estratégia de testes e diretrizes de privacidade/LGPD.
- [**Operação, Observabilidade e Runbooks**](runbooks.md) — Ambientes, pipeline CI/CD, observabilidade (logs, métricas, traces, health checks), runbooks de incidentes e restrições da demo pública.
- [**Roadmap, Backlog e Progresso**](roadmap.md) — Plano de 8 semanas, backlog priorizado (`VM-001` a `VM-035`), progresso da Sprint 01, fluxo Git e *Definition of Done*.
- [**Design System e Identidade Visual**](design-system.md) — Princípios visuais, tokens oficiais de cor (sidebar escura *slate-navy*, canvas claro editorial, ações, semânticos e paleta de dados), tipografia (`Plus Jakarta Sans` + `JetBrains Mono`) e regras de acessibilidade.
- [**Architecture Decision Records (ADRs)**](adr/README.md) — Registro das decisões arquiteturais estruturantes do MVP e seus gatilhos de revisão.
