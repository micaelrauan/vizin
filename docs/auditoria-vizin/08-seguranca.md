# 08 — Segurança

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Implementado** | Controle de segurança presente e operante no código-fonte ou banco. |
| **Parcialmente implementado** | Controle existe, mas há lacunas, configurações incompletas ou comportamento condicional. |
| **Não identificado** | Não há evidência no código de que a medida de segurança existe. |
| **Código morto / não utilizado** | Arquivo ou função existe mas não é chamado em fluxos ativos. |

---

## 2. Visão geral

Este documento apresenta uma avaliação de segurança do sistema Vizin, cobrindo autenticação, autorização (RLS), exposição de dados, pontos de atenção e possíveis brechas. O sistema utiliza **Supabase Auth** + **Row Level Security (RLS)** no PostgreSQL, com algumas inconsistências e pontos de atenção identificados na análise do código-fonte.

---

## 3. Autenticação

### 3.1. Provedor de auth

| Aspecto | Status | Detalhes |
|---------|--------|----------|
| **Supabase Auth exclusivo** | Implementado | Não há autenticação própria, JWT customizado, OAuth social ou provedor alternativo. Todo o fluxo de login/senha passa pelo Supabase. |
| **Arquivos** | `lib/services/supabase-service.ts`, `lib/supabase/client.ts` | Funções `signIn`, `signUp`, `signOut`, `getCurrentUser`, `resetPassword`. |

### 3.2. Fluxo de autenticação

| Etapa | Status | Observação |
|-------|--------|------------|
| **Acesso não autenticado** | Implementado | Usuário não logado é direcionado ao `LandingPage`. |
| **Login** | Implementado | `signIn(email, password)` + `selectedRole` escolhido na UI. **Problema**: o `selectedRole` **não é passado** na chamada de auth do Supabase (ver 3.4). |
| **Pós-login** | Implementado | `supabase.auth.onAuthStateChange` dispara `loadProfile`, `loadAllData`, `loadPrefs`. `setIsAuthenticated(true)`, `setAuthScreen('landing')`. |
| **Sessão** | Implementado | Persistência via cookies do Supabase (browser client). `supabase.auth.getSession()` verifica sessão na inicialização. `onAuthStateChange` reage a login/logout/token refresh. |
| **Logout** | Implementado | `signOut()` + limpeza do estado local do contexto. |
| **Recuperação de senha** | Parcialmente implementado | A função `resetPassword` existe no serviço, mas o fluxo UI em `AuthFlow.tsx` apenas **simula** o envio: define `forgotSent = true` e mostra toast. Não chama `resetPassword` do serviço. |

### 3.3. Pontos de atenção — Autenticação

| Assunto | Severidade | Descrição |
|---------|------------|-----------|
| **Role não passado no signIn** | **Alta** | O `selectedRole` é escolhido na UI de cadastro/login, mas **não é incluído** na chamada `signIn` do Supabase. O role vem do trigger `handle_new_user` (sempre `'Moradora'`) ou é alterado via `switchRole()` posteriormente. Isso pode causar desync entre o role exibido na UI e o role real no banco, permitindo que usuários acessem funcionalidades baseadas na role UI em vez do role real do banco. |
| **Senha fraca / política** | Não identificada | Não foi encontrada política de força de senha no código (ex: requisitos de complexidade). O Supabase Auth possui políticas próprias, mas não foram encontradas restrições no frontend. |
| **Recuperação de senha simulada** | Média | O fluxo "Esqueci minha senha" não envia e-mail real. Apenas define `forgotSent = true` e mostra toast. Usuário pode achar que recebeu e-mail quando não recebeu. |

---

## 4. Autorização e RLS (Row Level Security)

### 4.1. Políticas RLS no banco

As políticas RLS foram encontradas na migration `supabase/migrations/009_rls_policies.sql` e estão **implementadas no banco de dados**. Resumo por tabela:

| Tabela | Políticas principais | Status |
|--------|----------------------|--------|
| `profiles` | - SELECT: usuários veem próprio registro + síndico vê todas<br>- INSERT: apenas via trigger (`handle_new_user`)<br>- UPDATE: usuários veem próprio registro | Implementado |
| `notices` | - INSERT: apenas síndico<br>- SELECT: todos veem (visibilidade varia por role)<br>- UPDATE/DELETE: apenas síndico | Implementado |
| `visitors` | - SELECT: por condomínio (usuário vê visitantes do seu; portaria vê todas)<br>- INSERT: qualquer moradora<br>- UPDATE: portaria/Síndico (check-in, check-out, cancel)<br>- DELETE: síndico | Implementado |
| `reservations` | - SELECT: por condomínio (usuário vê suas + síndico vê todas)<br>- INSERT: qualquer usuário autenticado<br>- UPDATE: síndico cancela; usuário cancela própria<br>- DELETE: síndico | Implementado |
| `occurrences` | - SELECT: moradora vê próprias; síndico vê todas do condomínio<br>- INSERT: qualquer usuário autenticado<br>- UPDATE: apenas síndico altera status<br>- DELETE: somente admin/síndico | Implementado |
| `packages` | - SELECT: por apartamento/condomínio (RLS baseado em profile)<br>- INSERT: portaria adiciona pacote<br>- UPDATE: moradora confirma retirada<br>- DELETE: portaria/Síndico | Implementado |
| `invoices` | - SELECT: por condomínio (usuário vê as do seu; síndico vê todas)<br>- `payInvoice`: altera status para `Pago` (sem validação externa) | Implementado |

> **Observação importante:** As políticas RLS são a **fonte verdadeira de autorização** no banco de dados. O frontend também realiza verificações baseadas em `user.role`, mas a proteção definitiva está nas policies SQL. Se alguém chamar as funções do serviço diretamente (via console, API, etc.), as RLS policies do banco ainda se aplicam.

### 4.2. Fluxo de autorização frontend + backend

| Componente | Responsável | Observação |
|------------|-------------|------------|
| **Verificação de role no frontend** | `AppShell.tsx`, páginas (`components/pages/*.tsx`) | Itens de navegação, botões e seções são mostrados/ocultos baseados no `user.role` do contexto. |
| **Políticas RLS** | Banco de dados (PostgreSQL via Supabase) | São enforceadas em nível de linha para todas as operações SQL (SELECT, INSERT, UPDATE, DELETE). |
| **Possível desync** | ⚠️ Crítico | Como o `selectedRole` não é passado no `signIn`, o `user.role` no contexto pode vir do trigger (`'Moradora'` padrão) ou ser alterado via `switchRole()`. Se o usuário mudar o role via UI/console para `'Síndico'` mas as RLS policies ainda restringirem baseado no profile original, haverá comportamento inesperado. |

### 4.3. Pontos de atenção — Autorização

| Assunto | Severidade | Descrição |
|---------|------------|-----------|
| **Desync role UI vs banco** | **Alta** | Devido ao problema do item 3.4 (role não passado no signIn), pode haver inconsistência entre o que o usuário vê na UI (baseado no role que escolheu) e o que o banco permite (baseado no profile criado pelo trigger). Recomendado corrigir passando o role na metadata do signIn ou garantir que `switchRole()` seja sempre usado. |
| **payInvoice sem validação externa** | **Alta** | A função `payInvoice` apenas altera o status para `Pago` no banco. Não há verificação contra gateway de pagamento (Stripe, PIX, etc.). Qualquer usuário logado (dependendo das RLS settings) pode tecnicamente alterar o status de qualquer fatura. **Risco**: usuários poderiam "pagar" faturas sem realizar o pagamento real. |
| **Validação de senha** | Baixa | Não há evidência de política de força de senha no frontend. O Supabase Auth tem suas próprias políticas, mas o sistema não impõe requisitos adicionais antes de chamar `signUp`. |
| **Recuperação de senha não envia e-mail** | Média | O fluxo UI simula o envio, mas não chama a função real. Usuário pode ficar sem recuperação de senha se não lembrar da senha. |

---

## 5. Exposição de Dados e Privacidade

| Aspecto | Status | Observação |
|---------|--------|------------|
| **Isolamento por condomínio** | Implementado | RLS garante que usuários só acessam dados do seu próprio condomínio (profile.condominium_id). |
| **Visibilidade de dados sensíveis** | Implementado | Campos como `cpf`, `phone` no profile são armazenados no banco. Acesso restrito por RLS (usuários veem próprio perfil; síndico pode ver todos). |
| **Dados no localStorage (VizinContext)** | Não identificado / risco potencial | O `VizinContext` usa `localStorage` (`vizin_app_state_v1`) para dados mockados. Embora não seja usado no fluxo principal, se venha a ser ativado, os dados ficariam salvos no navegador do usuário, o que pode não ser adequado para dados sensíveis. **Recomendado**: remover ou garantir que não contenha dados sensíveis. |
| **API endpoints expostos** | Não aplicável | Não há backend próprio (Node/Express). Todo o backend é Supabase. Não há endpoints HTTP próprios que possam ser expostos indevidamente. |

---

## 6. Dependências e Ambiente

| Dependência | Status | Observação |
|-------------|--------|------------|
| **@google/genai** | Código morto / não utilizado | Listado em `package.json` (`^2.4.0`) mas **não há uso confirmado** em nenhum arquivo-fonte. Pode ser removida sem afetar funcionalidades. |
| **firebase-tools** (devDependency) | Código morto / não utilizado | `^15.0.0` em devDependencies. Nenhuma referência a Firebase no código. Pode ser removida. |
| **@hookform/resolvers** | Instalado, uso não confirmado | Em `package.json`, mas os formulários usam `useState` + validação manual. Não há import visível de react-hook-form nos componentes lidos. |
| **Soluções de ambiente** | ⚠️ Inconsistência | No `.env.example`: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` é referenciado no código (`client.ts`, `server.ts`) mas **não está no `.env.example`**. `SUPABASE_SERVICE_ROLE_KEY` está no `.env.example` mas **não é usada em nenhum arquivo-fonte** lido (apenas `ANON_KEY`/`PUBLISHABLE_KEY` são usadas). |

---

## 7. Resumo de Riscos e Recomendações

| Risco | Severidade | Recomendação |
|-------|------------|------------|
| **Role não passado no signIn** | **Alta** | **Corrigir imediatamente**: passar o `selectedRole` na metadata do `signIn` do Supabase, ou garantir que o `switchRole()` seja obrigatório no fluxo de cadastro. Isso afetará tanto a experiência do usuário quanto a segurança (RLS policies dependem do profile correto). |
| **Pagamento sem validação externa** | **Alta** | **Corrigir**: se o sistema pretender registrar pagamentos, é necessário integrar com um gateway real (Stripe/PIX) ou, no mínimo, adicionar uma verificação de que o pagamento foi confirmado antes de alterar o status para `Pago`. Caso não haja integração real, o rótulo da ação deve ser alterado de "Pagar" para "Marcar como pago" ou "Registrar pagamento". |
| **Recuperação de senha simulada** | Média | **Corrigir**: fazer o fluxo UI chamar `resetPassword` do serviço supabase, ou remover o botão "Esqueci minha senha" se não houver como enviar e-mails. |
| **Dependências não utilizadas** | Baixa | **Limpeza**: remover `@google/genai`, `firebase-tools` do `package.json` e quaisquer imports relacionados. Isso reduz a superfície de ataque e o tamanho do deploy. |
| **@hookform/resolvers sem uso** | Baixa | **Decisão**: ou implementar o uso de react-hook-form em todos os formulários, ou remover a dependência do `package.json` se a validação manual for a escolha intencional. |
| **VizinContext com localStorage** | Baixa | **Decisão**: o contexto não é usado no fluxo principal. Se não houver planos de reativá-lo, remover ou arquivar o arquivo `lib/vizin-context.tsx` e `lib/vizin-data.ts` para evitar confusão e possíveis vazamentos de dados no localStorage. |

---

## 8. Próximos passos para documentação

Os próximos documentos a serem gerados:

1. **09-problemas-e-pendencias.md** — Catalogação detalhada de todos os problemas identificados, código morto, dependências não utilizadas e brechas de segurança.
2. **10-glossario.md** — Glossário de termos usados na auditoria.
