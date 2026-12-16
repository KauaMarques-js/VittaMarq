# Operação, Observabilidade e Runbooks — VittaMarq

## 1. Ambientes

| Ambiente | Componentes |
|---|---|
| **Local** | Docker Compose: PostgreSQL, Redis, API (`apps/api`), worker (`apps/worker`) e web (`apps/web`) |
| **CI** | Banco descartável com fixtures de tenants A e B para testes de isolamento |
| **Staging** | Recursos separados, dados sintéticos e sandbox de cobrança |
| **Produção** | Banco PostgreSQL gerenciado, Redis, web, API e worker persistentes |

> [!IMPORTANT]
> O worker de filas (`apps/worker`) deve rodar em processo persistente; nunca executá-lo como simples função serverless de curta duração.

## 2. Pipeline CI/CD Planejado

```mermaid
flowchart LR
 PR[Pull request] --> L[Lint + typecheck]
 L --> T[Unit + integration]
 T --> B[Build]
 B --> S[Security scans]
 S --> E[E2E]
 E --> P[Preview/staging]
 P --> G[Approval]
 G --> D[Production]
```

Diretrizes operacionais de CI/CD:
- Proteger a branch `main` com revisão obrigatória de PR.
- Conceder permissões mínimas ao GitHub Actions e fixar *actions* por SHA de commit.
- Não expor segredos a PRs originados de forks externos.
- Manter migrations compatíveis com rollback da aplicação e aplicar padrão *expand/contract* em mudanças destrutivas.
- Exigir aprovação manual e *smoke test* para deploy em produção.

## 3. Observabilidade

- **Logs:** Formato JSON estruturado contendo `request_id`, tenant pseudonimizado quando útil, módulo e duração. Nunca registrar senhas, tokens ou payloads pessoais desnecessários.
- **Métricas:** Taxa de erros, latência, fila atrasada, retries, conexões ao banco, CPU e memória (evitar alta cardinalidade nos rótulos).
- **Traces:** OpenTelemetry distribuído entre API (`apps/api`) e worker (`apps/worker`).
- **Health Checks:** Endpoints `/health/live` e `/health/ready` sem exposição de detalhes internos sensíveis.
- **Alertas:** Erro persistente, saturação de recursos/fila e falha de backup.

## 4. Runbooks de Incidentes

### 4.1 Incidente de Isolamento Multi-tenant
1. Bloquear imediatamente a operação ou rota afetada.
2. Revogar sessões e acessos potencialmente comprometidos.
3. Preservar logs e evidências com acesso estritamente restrito.
4. Avaliar o alcance do vazamento e eventuais obrigações legais de comunicação.
5. Corrigir a falha, adicionar teste negativo automatizado reproduzindo o caso e validar antes de reativar.

### 4.2 Indisponibilidade de Fila / Redis
1. Manter o `outbox_events` persistido no PostgreSQL e acionar alerta operacional.
2. Restabelecer a instância do Redis.
3. Reprocessar os eventos pendentes pelo dispatcher/worker de forma idempotente.

### 4.3 Indisponibilidade do Banco de Dados
1. Interromper mutações na API retornando erro controlado ao cliente.
2. Verificar status e incidentes no provedor gerenciado.
3. Caso necessário, executar restauração a partir de backup cifrado conforme metas propostas (RPO alvo 24 h, RTO alvo 4 h).

### 4.4 Release Defeituoso
1. Executar rollback para a imagem anterior estável.
2. Validar compatibilidade do schema de banco com a versão restaurada.
3. Executar *smoke tests* antes de liberar tráfego normal.

## 5. Diretrizes para Demo Pública

- Utilizar exclusivamente empresas fictícias e dados sintéticos.
- Manter contas demo com limites restritos, reset periódico, sem disparo de e-mails reais e sem cobrança real.
- Aplicar *rate limit*, isolamento por sessão/tenant e exibir aviso claro de ambiente de demonstração.
- Nunca expor console privilegiado de operador na demo pública.
