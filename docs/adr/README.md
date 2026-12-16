# Architecture Decision Records (ADRs) — VittaMarq

Este diretório registra as decisões arquiteturais estruturantes do **VittaMarq**, documentando contexto, alternativas avaliadas, decisão tomada, consequências e gatilhos de revisão.

## Índice

| ID | Título | Status |
|---|---|---|
| [ADR-001](ADR-001-modular-monolith.md) | Monólito modular em NestJS com worker separado | Aceita |
| [ADR-002](ADR-002-shared-database-rls.md) | Banco compartilhado com `tenant_id` e PostgreSQL RLS | Aceita |
| [ADR-003](ADR-003-integer-cents-money.md) | Representação monetária em centavos inteiros | Aceita |
| [ADR-004](ADR-004-transactional-outbox-idempotent-workers.md) | Outbox transacional e consumidores idempotentes | Aceita |
| [ADR-005](ADR-005-simulated-billing-mvp.md) | Cobrança simulada e entitlements no servidor no MVP | Aceita |

## Template para Novos ADRs

```markdown
# ADR-XXX — Título da Decisão

**Status:** Proposta | Aceita | Substituída

## Contexto
Descrever o problema, restrições técnicas e objetivos.

## Alternativas consideradas
- Opção A
- Opção B

## Decisão
Descrever claramente a escolha adotada.

## Consequências
- Positivas
- Negativas / Trade-offs

## Gatilhos para revisão
Condições objetivas que justificam revisitar esta decisão.
```
