# ADR-005 — Cobrança Simulada e Entitlements no Servidor no MVP

**Status:** Aceita

## Contexto

O VittaMarq prevê planos comerciais (`Starter`, `Pro`, `Business`) com limites de membros e recursos diferenciados. Integrar um gateway de pagamentos real (checkout, webhooks fiscais, inadimplência, estornos de assinatura) logo no MVP adicionaria alto risco de escopo e dependências externas antes da validação do núcleo CRM + financeiro.

## Alternativas consideradas

- **Integrar cobrança real (Stripe/Pagar.me) desde a Semana 1:** atrasa a entrega do núcleo do produto e exige validação jurídica/fiscal precoce.
- **Ignorar planos e limites no MVP:** simplifica o início, mas deixa a arquitetura sem controle de *entitlements* e sujeita a retrabalho posterior.
- **Planos simulados com aplicação real de limites no servidor:** modelar `plans` e `subscriptions`, impor limites (ex.: contagem de membros ativos + convites pendentes em transação) no backend e deixar a cobrança real para V1 após testes em sandbox.

## Decisão

Utilizar **planos simulados e *entitlements* validados no backend** durante o MVP, mantendo cobrança real fora do caminho crítico até a V1 (sempre precedida por validação completa em ambiente sandbox).

## Consequências

- **Positivas:**
  - Mantém o foco do MVP em multi-tenancy, RBAC, RLS, CRM e financeiro gerencial.
  - Valida desde cedo a infraestrutura de limites e assinaturas no banco e na API.
- **Negativas / Trade-offs:**
  - Não permite operação comercial automatizada no lançamento inicial (`v0.1.0`).
  - Documentação e interface devem deixar claro que os planos do MVP são simulados e não anunciar recursos não implementados.

## Gatilhos para revisão

- Conclusão dos gates do MVP e decisão de abertura comercial, iniciando integração em sandbox de cobrança na V1.
