# ADR-004 — Outbox Transacional e Consumidores Idempotentes

**Status:** Aceita

## Contexto

Diversas ações de negócio no VittaMarq geram efeitos colaterais assíncronos (envio de convites, notificações de oportunidades ganhas, liquidações financeiras e exportações CSV). Publicar diretamente no Redis/BullMQ dentro ou após uma requisição HTTP pode causar perda de eventos ou inconsistência caso o banco faça rollback ou o broker esteja indisponível.

## Alternativas consideradas

- **Publicação direta no Redis após commit:** simples, mas sujeita a perda silenciosa de eventos em falhas entre o commit do banco e a publicação na fila.
- **Transações distribuídas (2PC):** complexidade elevada e incompatível com Redis/BullMQ.
- **Outbox transacional + dispatcher + worker idempotente:** gravar o evento em `outbox_events` na mesma transação ACID da mudança de negócio e publicar de forma assíncrona.

## Decisão

Adotar o padrão **Transactional Outbox** (`outbox_events` com `tenant_id` e RLS) gravado na mesma transação da operação de negócio, com **dispatcher restrito** publicando no Redis/BullMQ usando ID estável e **consumidores idempotentes** com *retry* exponencial e fila de falhas (*at-least-once delivery*).

## Consequências

- **Positivas:**
  - Garante consistência entre estado persistido e eventos emitidos, mesmo durante indisponibilidade temporária do Redis.
  - Permite reprocessamento seguro em caso de falhas transitórias.
- **Negativas / Trade-offs:**
  - Maior número de componentes e tabelas a monitorar (`outbox_events`, atraso do dispatcher, fila de falhas).
  - Exige que todos os handlers do worker sejam idempotentes e revalidem o contexto do tenant.

## Gatilhos para revisão

- Volume de eventos de outbox excedendo a capacidade de polling/dispatch do PostgreSQL, justificando CDC (*Change Data Capture*) ou particionamento da tabela de outbox.
