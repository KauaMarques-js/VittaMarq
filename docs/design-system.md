# Design System e Identidade Visual — VittaMarq

Este documento registra a paleta oficial, os tokens semânticos, a tipografia e as regras de acessibilidade do **VittaMarq**, implementados em [`apps/web/src/app/globals.css`](../apps/web/src/app/globals.css).

## 1. Princípios Visuais

- **Alta legibilidade operacional:** navegação ancorada em sidebar escura (*slate-navy*) combinada com área principal clara editorial para leitura prolongada de tabelas financeiras, cadastros de CRM e indicadores.
- **Anti-slop:** evitar gradientes chamativos, cores neon, sombras pesadas, *glassmorphism* decorativo ou barras multicoloridas sem função semântica.
- **Uso contido de cor:** superfícies neutras carregam a estrutura (bordas `1px`); a cor primária (`#1E3A5F`) destaca ações principais e foco; o acento quente (`#D98A4E`) fica restrito ao detalhe do logotipo e ao indicador `Workspace Ativo`; cores semânticas aparecem apenas em status reais e variações financeiras.
- **Idioma e precisão:** interface integralmente em `pt-BR` e valores financeiros em moeda `BRL` a partir de centavos inteiros ([ADR-003](adr/ADR-003-integer-cents-money.md)).

## 2. Tokens de Cor

### 2.1 Sidebar (Navegação Escura)

| Token CSS | Hex | Regra de Uso |
|---|---|---|
| `--color-sidebar` | `#141B29` | Fundo principal da barra lateral fixa e do drawer mobile |
| `--color-sidebar-elevated` | `#1E2738` | Item de navegação ativo, seletor de organização e card de plano |
| `--color-sidebar-border` | `#283347` | Divisórias e bordas `1px` internas da sidebar |
| `--color-sidebar-ink` | `#F8FAFC` | Texto primário, item ativo e monograma principal do logo |
| `--color-sidebar-muted` | `#94A3B8` | Rótulos secundários, slugs e ícones inativos |
| `--color-accent-warm` | `#D98A4E` | Detalhe geométrico do logo, badge `Workspace Ativo`, progresso de plano e `:focus-visible` na sidebar |
| `--color-accent-warm-soft` | `#332720` | Fundo suave exclusivo do badge `Workspace Ativo` |

### 2.2 Área Principal (Canvas Claro Editorial)

| Token CSS | Hex | Regra de Uso |
|---|---|---|
| `--color-canvas` | `#F5F6F8` | Fundo geral da área principal e cabeçalhos sutis de tabela |
| `--color-surface` | `#FFFFFF` | Cards, tabelas, inputs, topbar e superfícies de leitura |
| `--color-surface-subtle` | `#F8FAFC` | Hover discreto de botões secundários e fundos neutros |
| `--color-border` | `#E2E6EC` | Bordas estruturais `1px` de cards, seções e linhas de tabela |
| `--color-border-strong` | `#CBD5E1` | Bordas de controles interativos (inputs e botões secundários) |
| `--color-ink` | `#0F172A` | Títulos, KPIs, dados principais e texto de alto contraste |
| `--color-ink-muted` | `#64748B` | Textos descritivos e metadados secundários |
| `--color-ink-subtle` | `#475569` | Legendas de apoio e subtítulos sobre canvas claro |

### 2.3 Ações e Marca

| Token CSS | Hex | Regra de Uso |
|---|---|---|
| `--color-brand` | `#1E3A5F` | Botão primário (com texto `#FFFFFF`), filtro ativo, links de ação e `:focus-visible` no canvas claro |
| `--color-brand-hover` | `#162C49` | Estado `hover`/`active` de ações primárias |
| `--color-brand-soft` | `#EEF3F9` | Superfície suave de destaque informativo e badges de marca |
| `--color-brand-border` | `#C5D5E8` | Borda correspondente a superfícies `--color-brand-soft` |

### 2.4 Estados Semânticos

Restritos a badges de status, alertas operacionais e variações monetárias:

| Estado | Texto | Fundo | Borda | Uso |
|---|---|---|---|---|
| **Sucesso / Receita** | `#047857` (`--color-success`) | `#ECFDF5` (`--color-success-soft`) | `#A7F3D0` | `Liquidado`, `Ativo`, `Ganha`, entradas (`+R$`) |
| **Alerta / Pendente** | `#B45309` (`--color-warning`) | `#FEF3C7` (`--color-warning-soft`) | `#FDE68A` | `Pendente`, `Proposta`, avisos de protótipo |
| **Erro / Despesa** | `#B91C1C` (`--color-danger`) | `#FEE2E2` (`--color-danger-soft`) | `#FECACA` | Erros, `Perdida`, saídas/despesas (`-R$`) |

### 2.5 Paleta de Dados (Funil CRM e Categorias)

Série sóbria de cinco tons para gráficos, barras de funil e legendas de categorias (sem neon):

| Token CSS | Nome | Hex | Uso Sugerido |
|---|---|---|---|
| `--color-data-1` | Ardósia | `#64748B` | Série 1 (ex.: etapa `Nova` / despesas operacionais) |
| `--color-data-2` | Verde-petróleo / Sálvia | `#4B9286` | Série 2 (ex.: etapa `Ganha` / receita recorrente) |
| `--color-data-3` | Azul-aço | `#5B85AA` | Série 3 (ex.: etapa `Qualificada` / projetos) |
| `--color-data-4` | Terracota suave | `#C2674A` | Série 4 (ex.: etapa `Perdida` / estornos e ajustes) |
| `--color-data-5` | Areia / Âmbar | `#D8B884` | Série 5 (ex.: etapa `Proposta` / infraestrutura) |

## 3. Tipografia

Carregada via `next/font/google` em `apps/web/src/app/layout.tsx` (com *self-hosting* automático no build):

- **Interface e títulos (`--font-sans`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`).
- **Valores monetários, datas e identificadores (`--font-mono`):** `JetBrains Mono` (`400`, `500`, `600`), combinada com a classe `.tabular-money` (`font-variant-numeric: tabular-nums`) para alinhamento vertical exato de cifras em `BRL` e datas civis (`DD/MM/AAAA`).

## 4. Regras de Acessibilidade

- **Contraste `AA+`:** manter relação mínima `4.5:1` em textos normais e botões (ex.: `#FFFFFF` sobre `#1E3A5F` > `11:1`; `#0F172A` sobre `#F5F6F8` > `16:1`; `#F8FAFC` sobre `#141B29` > `16:1`).
- **Foco visível (`:focus-visible`):** contorno `2px` com `outline-offset: 2px` em `#1E3A5F` sobre superfícies claras e em `#D98A4E` dentro de `.sidebar-surface` escura.
- **Independência de cor:** nunca depender exclusivamente da cor para comunicar receita, despesa ou status — sempre acompanhar de sinal explícito (`+R$` / `-R$`) e rótulo textual (`Liquidado`, `Pendente`, `Cancelado`, `Ativo`, `Arquivado`).
- **Semântica e teclado:** usar elementos nativos (`header`, `nav`, `aside`, `main`, `table`), `aria-current="page"` na navegação ativa, `aria-pressed` em filtros e suporte à tecla `Escape` em drawers/menus.
