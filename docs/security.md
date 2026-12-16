# Segurança, RBAC, Testes e Privacidade — VittaMarq

## 1. Matriz de Ameaças e Controles

| Risco | Controle Planejado | Evidência Esperada |
|---|---|---|
| Acesso cruzado / IDOR | Membership + RBAC + PostgreSQL RLS + FK composta | Testes negativos A/B por rota |
| Escalada de papel | Política central no servidor; proibir autopromoção | Testes de matriz RBAC |
| Roubo de sessão | HTTPS, cookies `HttpOnly` `Secure` `SameSite`, rotação e revogação | Testes de logout e replay |
| CSRF | Token ou validação de origem em mutações com cookies | Requisição externa rejeitada |
| Injeção SQL / XSS | Queries parametrizadas, validação de DTOs, CSP, escape | Testes automatizados e scanner |
| Abuso de login | Rate limit por IP/conta e mensagens genéricas | Testes de múltiplas tentativas |
| Vazamento em exportação / cache | Namespace por tenant, checagem de permissão, expiração, CSV seguro contra fórmulas | Testes concorrentes |
| Webhook falso / repetido | Validação de assinatura do provedor, controle de replay/idempotência | Testes em sandbox |
| Segredos expostos | Secrets manager, `.gitignore`, scanner de segredos | CI sem credenciais expostas |
| Perda de dados | Backup cifrado e teste periódico de restauração | Runbook registrado |

## 2. Autenticação e Sessões

- **Hashing de senhas:** `Argon2id`.
- **Tokens:** JWT de acesso de curta duração (ex.: 10 minutos) combinado com *refresh token* rotativo armazenado no banco como hash, com detecção de reutilização.
- **Armazenamento no cliente:** Não armazenar tokens sensíveis em `localStorage`. Utilizar cookies `HttpOnly`, `Secure` e `SameSite`, preferencialmente com web e API sob mesma origem via proxy e CORS restrito às origens exatas.
- **Ciclo de vida:** Revogar sessões após troca de senha ou incidente; revalidar membership em cada operação.
- **Operadores da plataforma:** Exigir MFA antes de habilitar acesso em produção.

## 3. Matriz RBAC Inicial

| Ação | Owner | Admin | Financeiro | Comercial | Viewer |
|---|---|---|---|---|---|
| Gerenciar plano | Sim | Não | Não | Não | Não |
| Gerenciar membros | Sim | Sim* | Não | Não | Não |
| Editar CRM | Sim | Sim | Não | Sim | Não |
| Consultar CRM | Sim | Sim | Não | Sim | Sim |
| Editar financeiro | Sim | Sim | Sim | Não | Não |
| Consultar financeiro | Sim | Sim | Sim | Não | Não |
| Consultar auditoria | Sim | Sim | Não | Não | Não |

\* **Restrições importantes:**
- `Admin` não pode promover outro usuário a `Owner` nem alterar membros de privilégio superior.
- O último `Owner` de uma organização não pode ser removido.
- `Viewer` lê apenas CRM e indicadores comerciais do dashboard; o dashboard respeita as permissões de cada indicador.
- **Operador SaaS / Plataforma** é um papel separado em console distinto (V1), sem acesso rotineiro aos dados empresariais dos tenants.

## 4. Regras de Negócio Críticas para Integridade

- **Dinheiro:** Valores monetários persistidos sempre como inteiros em **centavos** (`amount_cents`), moeda `BRL` no MVP. Nunca usar `float` para valores financeiros.
- **Lançamentos financeiros:** Status `PENDENTE`, `LIQUIDADO`, `CANCELADO`. Correções de lançamentos liquidados preservam o histórico via **estorno** e criação de novo lançamento.
- **Pipeline:** Etapas `NOVA` → `QUALIFICADA` → `PROPOSTA` → `GANHA` / `PERDIDA`, com reabertura auditada.
- **Datas e fuso horário:** Instantes persistidos em UTC; vencimentos como data civil; exibição convertida para o fuso configurado na organização.
- **Limites de plano:** Contagem de membros inclui usuários ativos e convites pendentes não expirados, validada em transação para evitar condições de corrida.
- **Clientes:** Arquivamento preserva vínculos históricos; exclusão definitiva segue política de retenção e privacidade.

## 5. Estratégia de Testes

> [!NOTE]
> A meta inicial de cobertura de *branches* para módulos críticos é de 80%, sem substituir casos de segurança específicos. Nenhuma afirmação de cobertura ou desempenho deve ser publicada antes da execução real das suítes.

- **Unitários:** Cálculos monetários em centavos, transições de estado, regras de *entitlements* e políticas RBAC.
- **Integração (PostgreSQL real + role de runtime):** Leitura, inserção, edição e exclusão entre tenants A e B; chamadas sem contexto `app.tenant_id`; tentativa de FKs cruzadas; alternância de tenant no pool de conexões; aceite de convites concorrentes.
- **E2E (Playwright):** Onboarding, alternância de empresa, CRM, financeiro, convite, acessibilidade básica, exportação CSV e estados de erro.
- **Worker:** Retry exponencial, deduplicação/idempotência, falha entre publicação e confirmação e comportamento com tenant suspenso.
- **Carga (k6):** Cenário inicial planejado com 50 usuários concorrentes e massa sintética para medir p50/p95/p99, taxa de erro e saturação.
- **Segurança:** Análise de dependências, verificação de segredos, testes de autorização negativa e validação de entradas.

## 6. Privacidade e LGPD

- Aplicar minimização de dados, finalidade explícita, retenção configurada, exportação de dados e atendimento a direitos do titular.
- Identificar formalmente responsabilidades de controlador e operador antes de qualquer operação comercial.
- Dados de demonstração devem ser inteiramente sintéticos; nunca versionar informações pessoais reais no repositório.
- **Avaliação jurídica dedicada é obrigatória** antes de alegar conformidade integral com a LGPD.
