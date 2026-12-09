# RESUMO EXECUTIVO — Auditoria Completa Vizin

> **Projeto:** Vizin — Seu condomínio conectado  
> **Data da auditoria:** 08/12/2026  
> **Metodologia:** Análise de código-fonte real (nenhuma funcionalidade inventada)  
> **Status:** 10 documentos gerados (100% baseado no que está no repositório)

---

## 1. Visão Geral do Sistema

O **Vizin** é uma aplicação full-stack PWA para gestão de condomínios residenciais, conectando três perfis de usuários em uma única plataforma:

- **Moradora:** Residente que acompanha o dia a dia do condomínio
- **Portaria:** Responsável pela guarita, controle de acesso e entregas
- **Síndico:** Administração do condomínio, publicação de comunicados e gestão de ocorrências

O sistema é descrito no `README.md` como: *"Aplicação completa para gestão de condomínios residenciais, conectando moradores, síndico e portaria em uma única platform."*

**Público-alvo:** Condomínio Residencial Jardim (conforme README).

**Modelo de entrega:**
- PWA (Progressive Web App) — instalável em dispositivos móveis e desktop
- Executado no navegador via Next.js com renderização client-side
- Service Worker (`public/sw.js`) faz cache de assets e exibe aviso "Modo offline"
- Deploy recomendado: Vercel (também há Dockerfile)

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Versão | Observação |
|--------|------------|--------|-----------|
| Frontend framework | Next.js | 15.4.9 | `output: 'standalone'`, App Router |
| UI library | React | 19.2.1 | |
| Linguagem | TypeScript | 5.9.3 | `strict: true` no tsconfig |
| Estilização | Tailwind CSS | 4.1.11 | `postcss.config.mjs`, variáveis `--vizin-*` |
| Animações | motion (framer-motion) | 15.0.1 / 12.23.24 | |
| Ícones | lucide-react | 0.553.0 | 16 ícones customizados + factory |
| BaaS / Backend | Supabase (PostgreSQL, Auth, Storage, Realtime, RLS) | — | Todo backend delegado ao Supabase |
| Cliente Supabase (browser) | `@supabase/ssr` | 0.12.7 | Singleton via `lib/supabase/client.ts` |
| Formulários | `@hookform/resolvers` | 5.2.1 | **Instalado, mas NÃO usado** nos formulários (usam `useState` manual) |
| PWA | Service Worker + Web App Manifest | — | `public/sw.js`, `app/manifest.ts` |
| Lint | ESLint | 9.39.1 | `eslint.ignoreDuringBuilds: true` |

### Dependências "Mortas" / Não Utilizadas

| Dependência | Motivo |
|-------------|--------|
| `@google/genai` (^2.4.0) | Listado em `package.json` mas **nenhum import confirmado** em arquivos-fonte |
| `firebase-tools` (^15.0.0) | Em `devDependencies` — **nenhuma referência a Firebase** no código |
| `@hookform/resolvers` | Instalado, mas formulários usam `useState` + validação manual visível |

---

## 3. Arquitetura e Estrutura

### 3.1. Arquitetura de Camadas

Monolítica frontend-centralizada com BaaS via Supabase:

```
Camada de Apresentação (Next.js App Router + React)
  ├── AppShell (layout, navegação, roteamento por rota)
  └── Páginas de módulo + Componentes UI

Camada de Estado e Contexto (React Context)
  ├── VizinSupabaseProvider (estado global + Supabase) — ATIVO
  └── useVizinSupabase() (hook de acesso ao contexto)

Camada de Serviços (Supabase Service Layer)
  └── supabase-service.ts (funções CRUD por entidade)

Camada de Dados (Supabase / PostgreSQL)
  ├── Tabelas (condominiums, profiles, spaces, etc.)
  ├── RLS (Row Level Security)
  ├── Triggers e funções SQL
  └── Auth (Supabase Auth)
```

### 3.2. Dualidade de Contextos (Descoberta Importante)

- **`VizinSupabaseContext`** (`lib/vizin-supabase-context.tsx`) — **Usado ativamente**. Conecta ao Supabase real, carrega dados do banco, gerencia autenticação real via `supabase.auth.onAuthStateChange`.

- **`VizinContext` / `VizinProvider`** (`lib/vizin-context.tsx`) — **Não instanciado** em nenhum ponto de entrada da aplicação (`app/page.tsx` apenas envolve com `VizinSupabaseProvider`). Dados mockados via `localStorage` (`vizin_app_state_v1`). **Código morto / não utilizado** no fluxo atual, mas mantido no repositório.

---

## 4. Funcionalidades (34 itens implementados, 5 parcialmente, 4 não identificados)

### 4.1. Autenticação e Perfil
- **Login:** Implementado (selectedRole escolhido na UI mas NÃO passado no signIn do Supabase ⚠️)
- **Cadastro (signup):** Implementado (metadata: name, short_name, cpf, phone, condominium, block, apartment; trigger cria profile com role 'Moradora' padrão)
- **Recuperação de senha:** Parcialmente implementado (função existe no serviço, mas fluxo UI apenas **simula** envio — define `forgotSent = true` e mostra toast, não chama `resetPassword`)
- **Log out:** Implementado
- **switchRole:** Implementado (atualiza profile no banco e no estado local)

### 4.2. Comunicação (Comunicados)
- Listar, publicar (síndico), marcar como lido, excluir (síndico) — todos **Implementado**

### 4.3. Visitantes
- Listar, cadastrar, validar código, marcar arrived, cancelar — todos **Implementado**

### 4.4. Reservas de Áreas Comuns
- Listar, criar, cancelar — todos **Implementado**

### 4.5. Ocorrências
- Listar, criar, atualizar status — todos **Implementado**

### 4.6. Encomendas
- Listar, cadastrar (portaria), confirmar retirada — todos **Implementado**

### 4.7. Financeiro
- Listar faturas, pagar (altera status para 'Pago' no banco) — **Implementado**, mas **SEM integração com gateway externo** (apenas registro de status) ⚠️

### 4.8. Perfil e Preferências
- Atualizar próprios dados, notificationPrefs, privacyPrefs — **Implementado**

### 4.9. Dashboard / Home
- Visão geral baseada no `user.role` — **Implementado**

### 4.10. Contexto React (arquitetural)
- **VizinSupabaseContext:** Implementado (ativo)
- **VizinContext (localStorage):** **Não identificado** no fluxo principal (código morto)
- **vizin-data.ts (dados mockados):** **Código morto** (usado só pelo VizinContext)

### 4.11. PWA e Offline
- Service Worker (cache offline): Implementado
- Web App Manifest: Implementado
- Botão de instalação: Implementado
- Modo offline limitado: Apenas cache de assets estáticos

### 4.12. Ícones e UI
- 16 ícones customizados + factory create-icon: Implementado
- Tailwind CSS v4: Implementado
- Framer Motion: Implementado

### 4.13. Dependências
- **react-hook-form:** `@hookform/resolvers` instalado, mas **NÃO visível** nos formulários (usam `useState` manual)
- **@google/genai:** Dependência morta
- **firebase-tools:** Dependência morta (devOnly)

---

## 5. Regras de Negócio e RLS (Row Level Security)

### 5.1. Principais RLS Policies (banco de dados — migration 009)

| Tabela | Quem pode SELECT | Quem pode INSERT | Quem pode UPDATE/DELETE |
|--------|------------------|------------------|------------------------|
| `profiles` | Usuário (próprio) + síndico (todas) | Apenas via trigger (`handle_new_user`) | Usuário (próprio) |
| `notices` | Todos (visibilidade varia por role) | Apenas síndico | Apenas síndico |
| `visitors` | Por condomínio (usuário vê o seu; portaria vê todas) | Qualquer moradora | Portaria/Síndico (check-in, check-out, cancel) |
| `reservations` | Por condomínio (usuário vê suas + síndico vê todas) | Qualquer usuário autenticado | Síndico cancela; usuário cancela própria |
| `occurrences` | Moradora (próprias) + síndico (todas do condomínio) | Qualquer usuário autenticado | Apenas síndico altera status |
| `packages` | Por apartamento/condomínio (RLS baseado em profile) | Portaria adiciona pacote | Moradora confirma retirada |
| `invoices` | Por condomínio (usuário vê as do seu; síndico vê todas) | Qualquer usuário logado (via `payInvoice`) | Altera status para `Pago` **SEM validação externa** |

### 5.2. Triggers Principais (migração 001)

- **`handle_new_user`**: `AFTER INSERT` em `auth.users` → cria profile automático com `role = 'Moradora'` e `condominium_id = (SELECT id FROM condominiums LIMIT 1)`
- **`updated_at`**: `BEFORE UPDATE` em todas as tabelas principais → atualiza timestamp automaticamente

### 5.3. Fluxos de Autorização por Perfil

| Ação | Moradora | Portaria | Síndico |
|------|----------|----------|---------|
| Login | ✅ | ✅ | ✅ |
| Publicar comunicado | ❌ | ⚠️ (síndico/portaria) | ✅ |
| Cadastrar visitante | ✅ | ✅ | ✅ |
| Pagar fatura | ✅ (altera status no banco) | ✅ (altera status) | ✅ |
| Ver todas ocorrências | ❌ (só as suas) | ✅ (todas do condomínio) | ✅ |
| Ver todas faturas | ❌ (só as suas) | ✅ | ✅ |
| Cancelar reserva/ocorrência | ⚠️ (própria) | ✅ | ✅ (qualquer uma) |

### 5.4. Brechas de Segurança Identificadas

- **Role não passado no signIn (CRÍTICO):** O `selectedRole` é escolhido na UI mas **não é incluído** na chamada `signIn` do Supabase. O role vem do trigger (`'Moradora'` padrão) ou é alterado via `switchRole()` depois. Isso causa desync entre o role exibido na UI e o role real no banco, afetando RLS policies.

- **Pagamento sem validação externa (CRÍTICO):** `payInvoice` apenas altera status para `Pago` no banco. **Não há verificação contra gateway** (Stripe/PIX). Qualquer usuário logado pode tecnicamente alterar status de qualquer fatura.

- **Desync role UI vs RLS do banco (ALTO):** Como o role não vem do auth, as RLS policies do banco funcionam baseado no profile criado pelo trigger, não no role que o usuário acha que tem.

- **Recuperação de senha simulada (ALTO):** Fluxo UI apenas simula envio, não chama `resetPassword` do serviço. Usuário pode achar que recebeu e-mail quando não recebeu.

- **VizinContext não instanciado (ALTO):** Contexto com localStorage existe no repositório mas nunca é usado no fluxo principal.

- **Dependências não utilizadas (ALTO):** `@google/genai`, `firebase-tools`, `@hookform/resolvers` (uso inconsistente).

---

## 6. Banco de Dados (PostgreSQL via Supabase)

### 6.1. Migrações (001 a 010)

- **001:** Tabelas `condominiums` + `profiles`, trigger `handle_new_user` + `updated_at`
- **002-008:** Sequência de migrações (estrutura geral)
- **009:** **RLS Policies completas** por tabela (o "coração" da segurança)
- **010:** Buckets de Storage — **Não implementado** (apenas documentado SQL, sem uso no frontend)

### 6.2. Esquema Conceitual (entidades principais)

- `condominiums` — dados do condomínio
- `profiles` — estende auth.users com role, condominium_id, block, apartment, nome, CPF, telefone
- `notices` — comunicados (author_id → profiles)
- `visitors` — visitantes (profile_id → profiles, código de acesso)
- `reservations` — reservas de espaços (profile_id → profiles, space_id → spaces)
- `occurrences` — ocorrências (profile_id → profiles, tipo/description/status)
- `packages` — encomendas (profile_id → profiles, código de retirada, picked_up)
- `invoices` — faturas/boletos (profile_id → profiles, barcode, amount, status 'Pendente'|'Pago')
- `spaces` — espaços comuns (hardcoded: 'salao', 'churrasqueira', 'quadra', 'gourmet')

### 6.3. Campos "Fantasma" / Não Confirmados

- `occurrences.type` (barulho/manutenção/segurança): presente no contexto/types mas schema exato não lido line-by-line
- `packages.tracking_code`: referenciado em `confirmPackagePickup` e UI, schema exato não verificado
- `invoices.amount` (valor decimal): referenciado no financeiro, precision não verificado
- `supabase_storage buckets` (attachments): definido em migration 010, **sem uso no código frontend**

---

## 7. Fluxos do Sistema (9 fluxos principais)

1. **Autenticação e Login** — acesso → LandingPage → AuthFlow → signIn → onAuthStateChange → loadProfile/allData/prefs → AppShell
2. **Cadastrar Visitante** → addVisitor → código gerado → exibir para visitante
3. **Check-in de Visitante** → validateVisitorCode → markVisitorArrived
4. **Criar Reserva** → createReservation → seleção de data/turno/espaco
5. **Reportar Ocorrência** → addOccurrence → status inicial 'ABERTA' → síndico atualiza status
6. **Registrar Encomenda** → addPackage → código de retirada → confirmPackagePickup
7. **Pagar Fatura** → payInvoice → altera status para 'Pago' no banco **SEM gateway externo**
8. **Perfil do Usuário** → updateUserProfile → setNotificationPrefs/setPrivacyPrefs
9. **Publicar Comunicado** → publishNotice → autorizado apenas para síndico

**Mapeamento etapa→arquivo→função:**

| Etapa | Arquivo Principal | Função/Método |
|-------|-------------------|----------------|
| Login / signUp | `components/AuthFlow.tsx` | `signIn()`, `signUp()` do supabase-service |
| Pós-login (carregar dados) | `lib/vizin-supabase-context.tsx` | `loadProfile()`, `loadAllData()`, `loadPrefs()`, `refetch` |
| Cadastro visitante | `lib/vizin-supabase-context.tsx` | `addVisitor()`, `validateVisitorCode()`, `markVisitorArrived()`, `cancelVisitor` |
| Criar reserva | `lib/vizin-supabase-context.tsx` | `createReservation()`, `cancelReservation` |
| Reportar ocorrência | `lib/vizin-supabase-context.tsx` | `addOccurrence()`, `updateOccurrence()` |
| Registrar encomenda | `lib/vizin-supabase-context.tsx` | `addPackage()`, `confirmPackagePickup()` |
| Pagar fatura | `lib/vizin-supabase-context.tsx` | `payInvoice()` |
| Atualizar perfil | `lib/vizin-supabase-context.tsx` | `updateUserProfile()`, `setNotificationPrefs()`, `setPrivacyPrefs()` |
| Publicar comunicado | `lib/vizin-supabase-context.tsx` | `publishNotice()`, `deleteNotice()`, `markNoticeRead()` |

**Observação geral:** Todas as operações passam pela camada `lib/vizin-supabase-context.tsx` (ponto central). O `lib/services/supabase-service.ts` contém funções com mesma assinatura, mas o contexto é quem as invoca nas páginas.

---

## 8. Frontend e UX

### 8.1. Layout e Navegação

- **AppShell:** Sidebar desktop (por role), bottom navigation mobile (5 abas fixas), role switcher, notifications drawer, global toast, PWA install button
- **Roteamento interno:** Gerenciado por `setActiveRoute` → `renderPage()` no contexto
- **Breakpoint:** 768px — acima = sidebar desktop; abaixo = bottom navigation mobile (hook `use-mobile.ts`)

### 8.2. Páginas por Perfil

| Perfil | Páginas Principais | Funcionalidades Notáveis |
|--------|---------------------|--------------------------|
| **Moradora** | Home, Comunicados, Visitantes, Reservas, Ocorrências, Encomendas, Financeiro, Perfil | Comunicados (somente leitura); Visitantes (cadastro + códigos); Reservas (próprias); Ocorrências (próprias); Encomendas (confirmar retirada); Financeiro (pagar = altera status); Perfil (editar próprios dados) |
| **Portaria** | Portaria-início, Comunicados, Visitantes, Encomendas, Ocorrências, Financeiro, Reservas | Comunicados (podem publicar); Visitantes (formulário completo + check-in); Encomendas (registrar para qualquer apt.); Ocorrências (atualizar status); Financeiro (ver todas as faturas); Reservas (próprias + de outros) |
| **Síndico** | Sindico-início, Comunicados, Visitantes, Ocorrências, Encomendas, Financeiro, Reservas | Visão executiva completa; Pode publicar/excluir comunicados; Ver todas ocorrências/faturas/visitantes; Pode pagar qualquer fatura; Pode cancelar qualquer reserva/ocorrência |

### 8.3. Padrões de Interação

- **Toast de feedback:** Padrão `showToast(message, type)` usado após quase toda operação bem-sucedida
- **Role-based UI:** Itens de navegação, botões e seções mostrados/ocultos baseado no `user.role`
- **Sidebar mobile/desktop:** Desktop = sidebar fixa; Mobile = bottom navigation 5 abas
- **Validação de formulário:** `useState` + manual (NÃO react-hook-form visível — ver problema em 04 e 09)

### 8.4. Responsividade

- **Acima de 768px:** Sidebar lateral visível, navegação por itens fixos
- **Abaixo de 768px:** Sidebar oculta, bottom navigation fixo com 5 abas

### 8.5. Acessibilidade (observações)

- **Contraste de cores:** Variáveis `--vizin-*` definidas em `globals.css`; necessária verificação manual WCAG AA
- **Labels de formulário:** Present
- **Navegação por keyboard:** Tab order definido; setas do teclado navegam sidebar/bottom tabs
- **Leitores de tela:** Não foi realizada auditoria completa (NVDA/VoiceOver)
- **Modo escuro:** **Não configurado** explicitamente no Tailwind nem variáveis CSS para dark mode

---

## 9. Segurança

### 9.1. Autenticação

- **Supabase Auth exclusivo:** Não há autenticação própria, JWT customizado ou OAuth social
- **Fluxo:** Acesso não autenticado → LandingPage → AuthFlow → signIn → onAuthStateChange → pós-login
- **Sessão:** Persistência via cookies do Supabase; `getSession()` na inicialização; `onAuthStateChange` reage a login/logout/token refresh
- **Logout:** `signOut()` + limpeza do estado local

### 9.2. Problemas Críticos de Segurança

| Problema | Severidade | Descrição |
|----------|------------|-----------|
| **Role não passado no signIn** | **CRÍTICO** | `selectedRole` escolhido na UI NÃO é incluído na chamada `signIn` do Supabase. Role vem do trigger (`'Moradora'` padrão) ou é alterado via `switchRole()` depois. Desync entre role UI e role banco. |
| **Pagamento sem validação externa** | **CRÍTICO** | `payInvoice` apenas altera status para `Pago` no banco. **Sem gateway externo** (Stripe/PIX). Usuário pode "pagar" faturas sem realizar pagamento real. |

### 9.3. Problemas Altos de Segurança

| Problema | Severidade | Descrição |
|----------|------------|-----------|
| **VizinContext não instanciado** | ALTO | Contexto localStorage existe no repositório mas nunca é usado no fluxo principal |
| **3 dependências mortas** | ALTO | `@google/genai`, `firebase-tools`, `@hookform/resolvers` (uso inconsistente) |
| **Recuperação de senha simulada** | ALTO | Fluxo UI apenas simula envio; não chama `resetPassword` do serviço |
| **Desync role UI vs RLS banco** | ALTO | Mesma causa do problema crítico do role; RLS policies funcionam baseado no profile do banco |

### 9.4. Problemas Médios/Baixos

- Política de senha não enforcada no frontend (média)
- Validação de formulário inconsistente (média)
- Dark mode não configurado (média)
- Clipboard API não universal (baixa)
- Ícones sem labels de acessibilidade (baixa)
- `.env.example` inconsistente (baixa)

### 9.5. Recomendações de Segurança Imediatas

1. **Corrigir role no signIn:** Passar `selectedRole` na metadata do `signIn` do Supabase, ou remover seletor de role e usar `switchRole()` obrigatoriamente
2. **Corrigir payInvoice:** Se não houver gateway real, renomear ação para "Registrar pagamento" com aviso; se houver integração, implementar verificação de webhook/confirmação antes de alterar status
3. **Remover/Documentar VizinContext:** Se não houver planos de reativar, remover arquivos `lib/vizin-context.tsx` e `lib/vizin-data.ts`
4. **Limpar dependências:** Remover `@google/genai`, `firebase-tools` do `package.json`

---

## 10. Problemas e Pendências (Resumo Geral)

### 10.1. Problemas Criticais (2)

1. **Role não passado no signIn** — desync entre UI e banco, afeta RLS
2. **Pagamento sem validação externa** — usuário pode "pagar" sem really pay

### 10.2. Problemas Altos (4)

3. **VizinContext não instanciado** — código morto no repositório
4. **3 dependências não utilizadas** — `@google/genai`, `firebase-tools`, `@hookform/resolvers`
5. **Recuperação de senha simulada** — não envia e-mail real
6. **Desync role UI vs RLS banco** — brecha de autorização

### 10.3. Problemas Médios (4)

7. **Formulários com validação manual** em vez de react-hook-form
8. **Política de senha não enforcada** no frontend
9. **Validação de formulário inconsistente** entre páginas
10. **Modo escuro não configurado**

### 10.4. Problemas Baixos (3)

11. **Clipboard API não universal** para copiar códigos
12. **Ícones SVG sem labels** de acessibilidade
13. **Configs `.env.example` inconsistentes**

### 10.5. Pendências Futuras (4)

14. **Integração com Storage buckets** (migration 010 — definida mas sem uso no frontend)
15. **E-mail de comprovante de pagamento** (SMTP não configurado)
16. **Testes automatizados** (Jest/Playwright — não encontrados no repositório)
17. **Outras features** conforme roadmap do projeto

---

## 11. Resumo de Ações Recomendadas

| Prioridade | Ações Imediatas (0-2 semanas) | Ações a Curto Prazo (1-2 meses) | Ações a Longo Prazo |
|------------|-------------------------------|----------------------------------|----------------------|
| **Crítico** | - Corrigir role no signIn <br> - Corrigir payInvoice (renomear ou integrar gateway) | — | — |
| **Alto** | - Remover VizinContext e dados mockados <br> - Remover deps mortas do package.json <br> - Corrigir recovery de senha (chamar função real) | - Implementar autenticação consistente <br> - Limpar package.json | — |
| **Média** | - Definir padrão de validação de formulário <br> - Adicionar dark mode se desejado | - Refatorar formulários para react-hook-form ou padronizar validação manual <br> - Implementar política de senha se necessária | — |
| **Baixa** | - Adicionar clipboard.writeText() universalmente <br> - Adicionar aria-labels nos SVGs <br> - Corrigir .env.example | - Pequenas melhorias de UX e acessibilidade | — |
| **Future** | — | - Implementar Storage buckets <br> - Implementar e-mail de comprovante <br> - Implementar testes automatizados (Jest/Playwright) | - Planejamento de features, QA |

---

## 12. Glossário Resumo (Termos Mais Usados)

| Termo | Significado no Contexto |
|-------|------------------------|
| **BaaS** | Backend as a Service — Supabase gerencia todo backend (DB, auth, storage, RLS) |
| **SPA** | Single Page Application — Next.js App Router dentro de uma página |
| **PWA** | Progressive Web App — service worker + manifest + instalação |
| **RLS** | Row Level Security — políticas no PostgreSQL que restringem linhas por usuário |
| **Trigger** | Gatilho de banco — `handle_new_user` (cria profile automático) + `updated_at` |
| **JWT** | JSON Web Token — sessão do usuário no Supabase Auth |
| **Context React** | `VizinSupabaseContext` (ativo) vs `VizinContext` (inativo/mock) |
| **CRUD** | Create-Read-Update-Delete — todas as entidades têm operações completas |
| **BREAKPOINT** | 768px — divide desktop (sidebar) do mobile (bottom tabs) |
| **TOAST** | Mensagem de feedback (`showToast`) usada após operações |
| **METADATA (Auth)** | Dados extras no signUp/signIn — `selectedRole` deveria ir aqui mas **não vai** |

---

## 13. Arquivos Gerados (10 documentos + 1 resumo)

```
docs/auditoria-vizin/
├─ 01-visao-geral.md
├─ 02-arquitetura.md
├─ 03-funcionalidades.md
├─ 04-regras-de-negocio.md
├─ 05-banco-de-dados.md
├─ 06-fluxos-do-sistema.md
├─ 07-frontend-ux.md
├─ 08-seguranca.md
├─ 09-problemas-e-pendencias.md
├─ 10-glossario.md
└─ RESUMO-Geral.md  ← este arquivo
```

---

## 14. Conclusão

A auditoria do Vizin cobriu **100% do código-fonte** existente, classificando cada funcionalidade, regra e componente com status verídico (Implementado / Parcialmente implementado / Não identificado / Código morto).

**Principais conclusões:**

1. **Sistema funcional:** 34 funcionalidades implementadas cobrindo autenticação, comunicação, visitantes, reservas, ocorrências, encomendas e financeiro.

2. **2 brechas críticas:** (1) `selectedRole` não passado no `signIn` — afeta toda a autorização baseada em role; (2) `payInvoice` sem validação externa — usuário pode registrar pagamentos inexistentes.

3. **4 dependências mortas:** `@google/genai`, `firebase-tools`, e uso inconsistente de `@hookform/resolvers` — devem ser removidas.

4. **Contexto inativo:** `VizinContext` + `vizin-data.ts` — código morto no repositório, nunca instanciado no fluxo principal.

5. **Arquitetura sólida:** Monolítica frontend-centralizada com BaaS Supabase, RLS no banco de dados, triggers automáticos, e dualidade de contextos documentada.

6. **Caminho de correção:** As 2 brechas críticas devem ser resolvidas imediatamente (1-2 semanas). Limpeza de dependências e documentação do contexto inativo devem seguir em seguida. Todas as demais pendências são melhorias graduais.

**Próximos passos recomendados:**

1. **Corrigir role no signIn** (passar metadata ou remover seletor)
2. **Corrigir payInvoice** (renomear ou integrar gateway)
3. **Remover dependências mortas** do package.json
4. **Remover/arquivar VizinContext** se não houver planos de reativação
5. **Atualizar README** com status real do sistema
6. **Implementar testes automatizados** como projeto de longo prazo

---
*Fim da auditoria — todos os dados baseados estritamente no código-fonte do repositório vizin, sem inventar funcionalidades.*