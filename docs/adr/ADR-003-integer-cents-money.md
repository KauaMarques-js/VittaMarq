# ADR-003 — Representação Monetária em Centavos Inteiros

**Status:** Aceita

## Contexto

O módulo financeiro gerencial e o pipeline comercial do VittaMarq manipulam valores monetários (receitas, despesas, estornos, saldos e previsões), inicialmente em `BRL`. Erros de arredondamento de ponto flutuante comprometem saldos, conciliação e confiança no produto.

## Alternativas consideradas

- **Ponto flutuante (`float` / `double`):** rápido, porém sujeito a imprecisões binárias (ex.: `0.1 + 0.2 !== 0.3`).
- **`NUMERIC` / `DECIMAL` em banco + biblioteca decimal na aplicação:** preciso, porém adiciona sobrecarga de serialização e manipulação em DTOs JSON/TypeScript.
- **Inteiros em centavos (`amount_cents`):** armazenar e calcular valores na menor unidade da moeda como números inteiros (`bigint` / `integer` conforme escala).

## Decisão

Representar todos os valores monetários no banco de dados, contratos de API e regras de domínio como **números inteiros em centavos** (`amount_cents`), com moeda `BRL` no MVP. Nunca utilizar `float` para dinheiro.

## Consequências

- **Positivas:**
  - Aritmética exata para somas, subtrações e estornos sem perda de precisão.
  - Serialização simples e previsível entre PostgreSQL, NestJS e Next.js.
- **Negativas / Trade-offs:**
  - A camada de apresentação precisa converter centavos para formato monetário localizado (`R$ 100,00` ↔ `10000`).
  - Operações com múltiplas moedas ou frações menores que centavos exigirão adaptação explícita no futuro.

## Gatilhos para revisão

- Introdução de suporte multi-moeda com moedas de casas decimais diferentes (ex.: 0 ou 3 casas decimais).
- Necessidade de cálculos financeiros com taxas fracionárias de alta precisão (ex.: juros compostos ou tributação detalhada).
