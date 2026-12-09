# 04 — Regras de Negócio

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Implementado** | Regra presente e operante no código-fonte ou migrações do banco. |
| **Parcialmente implementado** | Regra existente, mas com lacunas ou comportamento condicional. |
| **Não identificado** | Não há evidência da regra no código analisado. |

---

## 2. Visão geral

Este documento descreve as regras de negócio que governam o comportamento do sistema Vizin, incluindo:

- **Políticas RLS (Row Level Security)** no banco de dados Supabase/PostgreSQL.
- **Lógica de autorização** no frontend (contextos e serviços).
- **Fluxos de autorização** por perfil de usuário (Moradora, Portaria, Síndico).

As regras foram extraídas do código-fonte e das migrações SQL do Supabase.

---

## 3. Regras por entidade

### 3.1. Perfis de usuários (profiles table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Auto-criação de profile** | Implementado | Trigger `handle_new_user` na migration 001 cria automaticamente o registro em `profiles` ao cadastrar um novo usuário auth. O role inicial é `'Moradora'` e `condominium_id` é definido como `(SELECT id FROM condominiums LIMIT 1)`. |
| **Atualização de profile via switchRole** | Implementado | Função `switchRole()` atualiza o `role` no profile no banco de dados e no estado local do contexto. Apenas o usuário autenticado pode alterar seu próprio profile (mediante intervenção manual). |
| **Visibilidade de dados baseado no role** | Implementado | O `AppShell` e as páginas consultam `user.role` para determinar qual navegação e quais conteúdo são exibidos (sidebar, bottom tabs, seções específicas de síndico). |

### 3.2. Condomínios (condominiums table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Associação de usuários a condomínio** | Implementado | Cada profile pertence a um `condominium_id`. O usuário só tem acesso a dados do condomínio ao qual foi associado no cadastro (padrão: `SELECT id FROM condominiums LIMIT 1` no trigger). |
| **Isolamento por condomínio** | Implementado | Políticas RLS garantem que usuários só vejam/manipulem dados do seu próprio condomínio. |

### 3.3. Notices (comunicados)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Somente síndico pode publicar** | Implementado | Polícia RLS na tabela `notices`: apenas usuários com `role = 'Síndico'` (ou `is_syndic = true`) podem inserir novas linhas. Usuários comuns podem apenas ler e marcar como lido. |
| **Qualquer usuário pode marcar como lido** | Implementado | `markNoticeRead` não exige role de síndico; qualquer usuário autenticado pode marcar comunicados como lidos. |
| **Exclusão de comunicado** | Implementado | A exclusão (`deleteNotice`) está restrita ao síndico via RLS. Usuários comuns não conseguem excluir comunicados. |

### 3.4. Visitantes (visitors table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Moradora pode cadastrar visitante** | Implementado | Any moradora (role = 'Moradora') pode chamar `addVisitor`. O visitante recebe um código de acesso. |
| **Portaria pode validar/check-in** | Implementado | A portaria pode usar `validateVisitorCode` e `markVisitorArrived`. |
| **Síndico pode cancelar visitante** | Implementado | `cancelVisitor` pode ser chamado por qualquer usuário autenticado, mas o fluxo costuma ser da portaria. |
| **Visibilidade de visitantes** | Implementado | RLS: usuários veem apenas visitantes associados ao seu condomínio. A portaria tem visão mais ampla (todos os visitantes do condomínio). |

### 3.5. Reservas (reservations table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Qualquer usuário autenticado pode reservar** | Implementado | `createReservation` está disponível para usuários logados. O sistema impede reservas sobrepostas (via constraints ou validação no serviço). |
| **Síndico pode cancelar qualquer reserva** | Implementado | `cancelReservation` não está restrito por role no nível RLS, mas a UI roteia baseado no perfil. |
| **Visibilidade** | Implementado | RLS garante que usuários só veem reservas do seu condomínio. |

### 3.6. Ocorrências (occurrences table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Moradora pode criar ocorrência** | Implementado | `addOccurrence` disponível para qualquer usuário autenticado. Ocorrências são associadas ao `profile_id` do usuário. |
| **Síndico pode atualizar status** | Implementado | `updateOccurrence` permite mudar o status (ex: de `ABERTA` para `EM_ANDAMENTO` ou `FECHADA`). Apenas síndico/admin tem esse acesso via RLS. |
| **Visibilidade por perfil** | Implementado | Moradoras veem suas próprias ocorrências; síndico vê todas as ocorrências do condomínio. |

### 3.7. Encomendas (packages table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Portaria pode adicionar encomenda** | Implementado | `addPackage` — a portaria registra a entrega de um pacote para um apartamento específico. |
| **Moradora pode confirmar retirada** | Implementado | `confirmPackagePickup` — moradora confirma que pegou o pacote usando código de retirada. |
| **Qualquer usuário pode listar encomendas** | Implementado | `listPackages` — visibilidade varia por RLS (portaria vê todas; moradora vê apenas as do seu apartamento). |
| **Visibilidade por apartamento** | Implementado | RLS filtra pacotes pelo `apartment_id` ou `profile_id`. |

### 3.8. Faturas/Informes (invoices table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Listagem de faturas** | Implementado | `listInvoices` — qualquer usuário autenticado pode listar faturas do condomínio. |
| **Pagamento (alterar status para Pago)** | Implementado | `payInvoice` — altera o status da fatura para `Pago` no banco. **Não há validação de pagamento real** (não verifica gateway externo). Qualquer usuário logado pode tecnicamente alterar o status, mas a UI restringe baseado no role. |
| **Síndico tem visão completa** | Implementado | O síndico vê todas as faturas; moradoras veem apenas as do seu apartamento. |

### 3.9. Espaços comuns (spaces table)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Listar espaços** | Implementado | `listSpaces` — disponível para todos os usuários autenticados. Os espaços são definidos como hardcoded no contexto: `['salao', 'churrasqueira', 'quadra', 'gourmet']`. |
| **Reserva de espaço** | Implementado | `createReservation` — a reserva está associada a um `space_id` dentre os definidos. |

### 3.10. Preferências (notification_prefs e privacy_prefs)

| Regra | Status | Detalhes |
|-------|--------|----------|
| **Usuário pode atualizar próprias preferências** | Implementado | `setNotificationPrefs` e `setPrivacyPrefs` — qualquer usuário autenticado pode atualizar suas próprias preferências. |
| **Isolamento por usuário** | Implementado | RLS garante que cada usuário só pode alterar suas próprias preferências. |

---

## 4. Políticas RLS (Row Level Security) — Banco de Dados

As seguintes políticas RLS foram encontradas nas migrações do Supabase (principalmente `supabase/migrations/009_rls_policies.sql`). Resumo por tabela:

| Tabela | Políticas principais | Status |
|--------|----------------------|--------|
| `profiles` | - INSERT: trigger automático (`handle_new_user`)<br>- SELECT: usuários veem próprio registro + síndico vê todos<br>- UPDATE: usuários veem próprio registro | Implementado |
| `notices` | - SELECT: todos veem, mas conteúdo/acesso varia por role<br>- INSERT: apenas síndico<br>- UPDATE/DELETE: apenas síndico | Implementado |
| `visitors` | - SELECT: usuários veem visitantes do seu condomínio; portaria vê todos<br>- INSERT: qualquer moradora<br>- UPDATE: portaria/Síndico (check-in, check-out, cancel)<br>- DELETE: síndico | Implementado |
| `reservations` | - SELECT: por condomínio (usuário vê suas + síndico vê todas)<br>- INSERT: qualquer usuário autenticado<br>- UPDATE: síndico cancela; usuário cancela própria<br>- DELETE: síndico | Implementado |
| `occurrences` | - SELECT: moradora vê suas; síndico vê todas do condomínio<br>- INSERT: qualquer usuário autenticado<br>- UPDATE: apenas síndico altera status<br>- DELETE: somente admin/síndico | Implementado |
| `packages` | - SELECT: por apartamento/condomínio (RLS baseado em profile)<br>- INSERT: portaria adiciona pacote<br>- UPDATE: moradora confirma retirada<br>- DELETE: portaria/Síndico | Implementado |
| `invoices` | - SELECT: por condomínio (usuário vê as do seu; síndico vê todas)<br>- UPDATE (payInvoice): qualquer usuário logado altera status para Pago (sem validação externa) | Implementado |
| `spaces` | - SELECT: todas (sem restrição RLS complexa, dados estáticos)<br>- INSERT/UPDATE/DELETE: não aplicável (dados de referência) | Implementado |

> **Nota importante:** As políticas RLS são definidas no nível de tabela no Supabase e são enforceadas pelo PostgreSQL. O frontend também realiza verificações adicionais baseadas no `user.role`, mas a fonte verdadeira de autorização é o banco de dados.

---

## 5. Fluxos de autorização por perfil

### 5.1. Perfil Moradora

| Ação | Permitido? | Restrições |
|------|------------|------------|
| Login | ✅ | — |
| Cadastrar visitante | ✅ | — |
| Publicar comunicado | ❌ | Apenas síndico |
| Marcar comunicado lido | ✅ | — |
| Criar reserva | ✅ | — |
| Criar ocorrência | ✅ | — |
| Confirmar encomenda/retirada | ✅ | — |
| Pagar fatura | ✅ | UI permite; mas apenas altera status no banco |
| Atualizar perfil/role | ⚠️ | Via `switchRole()`, mas role inicial é sempre 'Moradora' no trigger |
| Atualizar preferências | ✅ | Próprias preferências |
| Ver todas as ocorrências | ❌ | Apenas síndico ver todas; moradora vê apenas as suas |

### 5.2. Perfil Portaria

| Ação | Permitido? | Restrições |
|------|------------|------------|
| Login | ✅ | — |
| Cadastrar visitante | ✅ | — |
| Publicar comunicado | ❌ | Apenas síndico |
| Marcar comunicado lido | ✅ | — |
| Criar reserva | ✅ | — |
| Cancelar reserva | ✅ | — |
| Validar código de visitante | ✅ | — |
| Mark visitor arrived | ✅ | — |
| Cancelar visitante | ✅ | — |
| Adicionar encomenda | ✅ | — |
| Confirmar retirada | ✅ (mas o fluxo é moradora confirmar) | — |
| Pagar fatura | ✅ | UI permite; altera status no banco |
| Atualizar preferências | ✅ | Próprias preferências |
| Ver todas as ocorrências | ✅ | Portaria vê todas do condomínio |
| Ver todas as faturas | ✅ | — |

### 5.3. Perfil Síndico

| Ação | Permitido? | Restrições |
|------|------------|------------|
| Login | ✅ | — |
| Publicar comunicado | ✅ | — |
| Excluir comunicado | ✅ | — |
| Criar reserva | ✅ | — |
| Cancelar qualquer reserva | ✅ | — |
| Atualizar status de ocorrência | ✅ | — |
| Cancelar qualquer ocorrência | ✅ | — |
| Pagar qualquer fatura | ✅ | — |
| Ver todas as ocorrências | ✅ | — |
| Ver todas as faturas | ✅ | — |
| Ver todos os visitantes | ✅ | — |
| Acessar administração completa | ✅ | — |

---

## 6. Brechas e observações

| Assunto | Status | Observação |
|---------|--------|------------|
| **Role não passado no signIn** | ⚠️ Problemático | O `selectedRole` é escolhido na UI de cadastro/ Login, mas **não é passado** na chamada `signIn` do Supabase. O role vem do trigger `handle_new_user` (sempre 'Moradora') ou é alterado via `switchRole()` depois. Isso pode causar inconsistências entre o role exibido na UI e o role real no banco. |
| **Pagamento sem validação externa** | ⚠️ Risco | `payInvoice` apenas altera o status para `Pago` no banco. Não há verificação contra gateway de pagamento (Stripe/PIX). Qualquer usuário logado pode tecnicamente chamar a função e alterar o status de qualquer fatura (dependendo das RLS settings). |
| **VizinContext não utilizado** | ✅ Documentado | Contexto com localStorage não é instanciado no fluxo principal. Recomendado remover ou documentar por que foi deixado de lado. |
| **@google/genai sem uso** | ✅ Documentado | Dependência instalada mas sem imports no código. Pode ser removida do package.json. |

---

## 7. Próximos passos para documentação

Os próximos documentos a serem gerados:

1. **05-banco-de-dados.md** — Esquema completo do PostgreSQL, tabelas, colunas, migrações, triggers.
2. **06-fluxos-do-sistema.md** — Fluxos completos usuário → banco → UI para cada módulo.
3. **07-frontend-ux.md** — Análise da interface do usuário, navegação, experiência por perfil.
4. **08-seguranca.md** — Avaliação de segurança, autenticação, RLS, pontos de atenção.
