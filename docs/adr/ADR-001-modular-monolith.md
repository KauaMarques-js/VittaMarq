# ADR-001 — Monólito Modular em NestJS com Worker Separado

**Status:** Aceita

## Contexto

O VittaMarq inicia com desenvolvimento individual e escopo MVP enxuto centrado em autenticação, multi-tenancy, CRM, financeiro gerencial, auditoria e exportações assíncronas. É necessário manter velocidade de entrega, transações consistentes entre módulos e fronteiras claras sem incorrer em sobrecarga operacional prematura.

## Alternativas consideradas

- **Microserviços desde o início:** serviços separados para identidade, CRM, financeiro e auditoria, com comunicação síncrona/assíncrona distribuída.
- **Monólito único acoplado (incluindo jobs no processo HTTP):** tudo rodando na mesma instância API, inclusive filas pesadas.
- **Monólito modular com worker separado:** API NestJS organizada em módulos de domínio isolados e um processo worker dedicado (BullMQ) no mesmo monorepo TypeScript.

## Decisão

Adotar **monólito modular em NestJS** (`apps/api`) com **worker separado** (`apps/worker`) em monorepo TypeScript (`apps/` e `packages/`).

## Consequências

- **Positivas:**
  - Transações ACID simples entre módulos (ex.: criação de organização + membership Owner + auditoria + outbox).
  - Menor custo de infraestrutura, deploy e observabilidade no MVP.
  - Isolamento de cargas assíncronas (e-mails, exportações CSV) fora do caminho crítico HTTP.
- **Negativas / Trade-offs:**
  - Exige disciplina para não acoplar módulos diretamente via banco ou dependências circulares.
  - Deploy da API acopla os módulos síncronos no mesmo artefato.

## Gatilhos para revisão

- Saturação comprovada de um domínio específico que exija escala ou ciclo de deploy independente, sustentada por métricas reais de carga e latência.
- Crescimento da equipe exigindo times autônomos com pipelines totalmente separados.
