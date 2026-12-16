# Operação, Observabilidade e Runbooks — VittaMarq

## 1. Ambientes

| Ambiente | Componentes |
|---|---|
| **Local** | Docker Compose (`compose.yaml`): PostgreSQL `18.7-trixie` e Redis `8.12.1-alpine` com bind em `127.0.0.1`; API (`apps/api`), worker (`apps/worker`) e web (`apps/web`) rodando nativamente no host |
| **CI** | Banco descartável com fixtures de tenants A e B para testes de isolamento |
| **Staging** | Recursos separados, dados sintéticos e sandbox de cobrança |
| **Produção** | Banco PostgreSQL gerenciado, Redis, web, API e worker persistentes |

> [!IMPORTANT]
> O worker de filas (`apps/worker`) deve rodar em processo persistente; nunca executá-lo como simples função serverless de curta duração.

### 1.1 Operação da Infraestrutura Local (Docker Compose)

#### Configuração do `.env`
1. Copie `.env.example` para `.env` na raiz do repositório e substitua `POSTGRES_PASSWORD`, `REDIS_PASSWORD` e a senha em `DATABASE_URL` por valores locais fortes (nunca versione `.env` nem utilize credenciais reais no `.env.example`).
2. `compose.yaml` exige ambas as senhas sem fallback padrão: se faltarem ou estiverem vazias, o Compose falha imediatamente na interpolação.
3. **Diferença entre Compose e Node.js:** o Docker Compose lê `.env` na raiz automaticamente para interpolar `compose.yaml`. Os processos Node.js (`apps/api`, `apps/worker` e `apps/web`) carregam `.env` da raiz somente em desenvolvimento (`NODE_ENV` ausente ou `development`) via `util.parseEnv` do Node 24, sem sobrescrever variáveis já definidas no SO ou CI.

#### Inicialização, Health Checks, Logs e Reinicialização
- **Validar sintaxe sem expor segredos:** `docker compose config --quiet` (evite `docker compose config` sem `--quiet` em logs ou terminais compartilhados).
- **Subir e aguardar prontidão (`healthy`):** `docker compose up -d --wait`
- **Verificar status e health checks:** `docker compose ps` (`pg_isready` sobre TCP em `127.0.0.1:5432` para PostgreSQL; `REDISCLI_AUTH` + `redis-cli ping` para Redis).
- **Acompanhar logs:** `docker compose logs -f postgres redis`
- **Reiniciar serviços preservando dados:** `docker compose restart postgres redis`

#### Persistência e Diferença entre `stop`, `down` e `down -v`
- **Volumes nomeados:** `postgres_data` montado em `/var/lib/postgresql` (padrão oficial do PostgreSQL 18+, onde `PGDATA=/var/lib/postgresql/18/docker`) e `redis_data` montado em `/data` com persistência AOF (`appendonly yes`) e política `maxmemory-policy noeviction`.
- `docker compose stop`: apenas para os containers em execução, mantendo containers, rede e volumes intactos.
- `docker compose down`: para e remove containers e a rede dedicada, **preservando** os volumes nomeados (`postgres_data` e `redis_data`).
- `docker compose down -v`: remove containers, rede **e os volumes nomeados**, causando **perda irreversível** de todos os dados locais. **Não executar no ambiente principal** (usar apenas quando desejar reset intencional ou em ambiente de teste isolado).

#### Conflitos de Portas
- Os serviços publicam apenas em loopback (`127.0.0.1:${POSTGRES_PORT:-5432}:5432` e `127.0.0.1:${REDIS_PORT:-6379}:6379`).
- Se `5432` ou `6379` já estiverem ocupadas no host, ajuste `POSTGRES_PORT` e/ou `REDIS_PORT` no `.env` local e execute `docker compose up -d --wait`.

#### Verificações Rápidas Locais
- **PostgreSQL:** `docker compose exec -T postgres sh -ec 'PGPASSWORD="$POSTGRES_PASSWORD" psql -h 127.0.0.1 -p 5432 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT 1;"'`
- **Redis (autenticado):** `docker compose exec -T redis sh -ec 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli ping'` (esperado: `PONG`; sem autenticação deve retornar `NOAUTH`).
- Nunca executar `FLUSHALL` ou `FLUSHDB` em ambientes compartilhados ou com dados locais persistidos.

#### Limitações Atuais (Etapas 1.6 e 1.7)
- O usuário `POSTGRES_USER` (`vittamarq_admin` por padrão) é exclusivamente administrativo para inicialização local; conforme [ADR-002](adr/ADR-002-shared-database-rls.md), **não** deve ser utilizado como role de runtime da aplicação quando Prisma, migrations e RLS forem implementados.
- Ainda não há schema de negócio, migrations, conexão ativa ao PostgreSQL, RLS, filas empresariais, dispatcher de outbox ou conexão permanente do `apps/worker` ao Redis (as ressalvas de ciclo de vida do worker permanecem pendentes antes da conexão permanente).

### 1.2 Contrato de Variáveis de Ambiente e Carregamento

O contrato oficial está centralizado em `.env.example` na raiz do monorepo, dividido em cinco grupos:
- **Infraestrutura Docker Compose:** `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`, `REDIS_PASSWORD`, `REDIS_PORT`.
- **Geral:** `NODE_ENV` (`development` | `test` | `production`, padrão `development`).
- **API (`@vittamarq/api`):** `HOST` (padrão `127.0.0.1`), `PORT` (`1..65535`, padrão `3001`), `DATABASE_URL` (`postgres://`/`postgresql://`; opcional em `development`/`test` nesta etapa, obrigatória em `production`), `REDIS_URL` (`redis://`/`rediss://`, opcional nesta etapa) e `CORS_ORIGIN` (origens exatas `http://`/`https://` separadas por vírgula, sem wildcard `*` nem credenciais; padrão `http://localhost:3000` em `development`/`test`, obrigatória em `production`).
- **Worker (`@vittamarq/worker`):** `NODE_ENV`, `REDIS_URL` (opcional — modo `standby` se ausente) e `WORKER_SHUTDOWN_TIMEOUT_MS` (`100..300000`, padrão `10000`).
- **Web (`@vittamarq/web`):** `NODE_ENV` e apenas variáveis públicas estritamente necessárias com prefixo `NEXT_PUBLIC_` (atualmente `NEXT_PUBLIC_API_URL`, `http://`/`https://` sem credenciais, query ou fragmento; padrão `http://127.0.0.1:3001`).

Diretrizes operacionais:
- **Local vs. CI/Produção:** em desenvolvimento (`NODE_ENV` ausente ou `development`), as aplicações carregam `.env` da raiz via `util.parseEnv` sem sobrescrever variáveis já presentes no ambiente do SO. Em `test` e `production`, `.env` local **não** é carregado automaticamente — todas as variáveis devem ser injetadas pelo ambiente de CI, orquestrador ou secrets manager (ou explicitamente via `--env-file` do Node 24 quando aplicável).
- **Fail-fast e sanitização:** todas as aplicações validam seu subconjunto de variáveis na inicialização e encerram imediatamente em caso de configuração inválida, sem ecoar valores brutos, senhas ou credenciais em mensagens de erro ou logs.
- **Separação `NEXT_PUBLIC_*`:** jamais prefixar segredos (`DATABASE_URL`, senhas, chaves privadas ou tokens) com `NEXT_PUBLIC_`, pois variáveis com esse prefixo são injetadas no bundle cliente do Next.js. `apps/web/next.config.ts` valida e repassa exclusivamente `NEXT_PUBLIC_API_URL`.

## 2. Pipeline CI/CD

### 2.1 CI Inicial Implementado (`.github/workflows/ci.yml`)

Ativo em `push` para `main`, `pull_request` direcionado a `main` e `workflow_dispatch`:
- **Segurança e concorrência:** permissão mínima `contents: read`, todas as actions fixadas por SHA completo de 40 caracteres, `persist-credentials: false`, `timeout-minutes: 15`, cancelamento automático de execuções obsoletas em PRs preservando execuções em `main`, e sem uso de segredos reais.
- **Etapas executadas no job `Validate Workspace` (`ubuntu-latest`, Node `.nvmrc` = `24`, `pnpm` via `packageManager` com cache):**
  1. `pnpm install --frozen-lockfile`
  2. `pnpm format:check`
  3. `pnpm lint`
  4. `pnpm typecheck`
  5. `pnpm test` (`NODE_ENV=test`)
  6. `pnpm --filter "@vittamarq/api" test:e2e` (`NODE_ENV=test`)
  7. `pnpm build` (`NEXT_PUBLIC_API_URL=http://127.0.0.1:3001`)
  8. `docker compose --env-file .env.example config --quiet`

### 2.2 Evolução Planejada de CI/CD (Próximos Marcos)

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

Ainda planejado para marcos seguintes: testes de integração com PostgreSQL/RLS descartável (tenants A/B), scans de segurança dedicados, E2E Playwright, carga k6 e pipelines de deploy para staging/produção.

Diretrizes operacionais de CI/CD:
- Proteger a branch `main` com revisão obrigatória de PR e status check obrigatório do job `Validate Workspace`.
- Conceder permissões mínimas ao GitHub Actions e manter todas as *actions* fixadas por SHA completo de commit.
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
