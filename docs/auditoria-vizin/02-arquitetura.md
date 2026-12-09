# 02 — Arquitetura e Tecnologias

> **Status da documentação:** Completa (baseada em análise de código-fonte real)

---

## 1. Stack tecnológica

| Camada | Tecnologia | Versão | Arquivo de referência |
|--------|-----------|--------|----------------------|
| Frontend framework | Next.js | 15.4.9 | `package.json` |
| UI library | React | 19.2.1 | `package.json` |
| Linguagem | TypeScript | 5.9.3 | `package.json` |
| Estilização | Tailwind CSS | 4.1.11 | `package.json`, `postcss.config.mjs` |
| Animações | motion (framer-motion) | 15.0.1 / 12.23.24 | `package.json` |
| Ícones | lucide-react | 0.553.0 | `package.json` |
| Ícones customizados | SVG próprios | — | `components/icons/src/` |
| Backend / BaaS | Supabase (PostgreSQL, Auth, Storage, Realtime, RLS) | — | `lib/supabase/`, `supabase/migrations/` |
| Cliente Supabase (browser) | `@supabase/ssr` | 0.12.7 | `lib/supabase/client.ts` |
| Cliente Supabase (JS) | `@supabase/supabase-js` | 2.120.0 | `lib/services/supabase-service.ts` |
| Formulários | `@hookform/resolvers` | 5.2.1 | `package.json` (dependência instalada, uso não confirmado em todos os forms) |
| PWA | Service Worker + Web App Manifest | — | `public/sw.js`, `app/manifest.ts` |
| Lint | ESLint | 9.39.1 | `eslint.config.mjs` |
| Build | Next.js standalone output | — | `next.config.ts` |

### Observações sobre dependências

- `@google/genai` (^2.4.0) está listado em `package.json` mas **não há uso confirmado** dessa biblioteca em nenhum arquivo-fonte analisado. Pode ser dependência residual ou planejada.
- `firebase-tools` (^15.0.0) está em `devDependencies` mas não há referência a Firebase no código.
- `@hookform/resolvers` está instalado, mas os formulários no código usam estado local (`useState`) + validação manual, não react-hook-form visível nos componentes lidos.

---

## 2. Estrutura de pastas

```
vizin/
├── app/
│   ├── layout.tsx         # Root layout: metadata, viewport, PWARegisterAndStatus
│   ├── page.tsx           # Entry point: VizinSupabaseProvider + VizinRoot
│   ├── globals.css        # Variáveis CSS (--vizin-*), Tailwind imports
│   └── manifest.ts        # PWA Web App Manifest
├── components/
│   ├── pages/             # 10 páginas de módulo
│   │   ├── HomePage.tsx
│   │   ├── ComunicadosPage.tsx
│   │   ├── VisitantesPage.tsx
│   │   ├── ReservasPage.tsx
│   │   ├── OcorrenciasPage.tsx
│   │   ├── EncomendasPage.tsx
│   │   ├── FinanceiroPage.tsx
│   │   ├── PerfilPage.tsx
│   │   ├── PortariaPage.tsx
│   │   └── SindicoPage.tsx
│   ├── icons/
│   │   ├── src/           # 16 ícones React customizados + create-icon factory
│   │   └── svg/           # Arquivos SVG fonte
│   ├── AppShell.tsx       # Layout principal: sidebar, bottom nav, roteamento, toast
│   ├── AuthFlow.tsx       # Login, cadastro, recuperação de senha
│   ├── LandingPage.tsx    # Página de apresentação pré-autenticação
│   ├── PWAInstallButton.tsx
│   ├── PWARegisterAndStatus.tsx
│   └── VizinLogo.tsx
├── hooks/
│   ├── use-mobile.ts      # Detecção de breakpoint mobile (768px)
│   └── usePWAInstall.ts   # beforeinstallprompt, appinstalled, online status
├── lib/
│   ├── supabase/
│   │   ├── client.ts      # Browser Supabase client (singleton)
│   │   ├── server.ts      # Server Supabase client (cookies, apenas leitura)
│   │   └── types.ts       # Tipos gerados do banco (Database interface)
│   ├── services/
│   │   └── supabase-service.ts  # Camada de negócio: Auth + CRUD de todas as entidades
│   ├── vizin-supabase-context.tsx  # Contexto React principal (estado global + Supabase)
│   ├── vizin-context.tsx           # Contexto alternativo com dados mockados (não usado ativamente)
│   ├── vizin-data.ts               # Dados iniciais mockados (demo data)
│   ├── vizin-types.ts              # Tipos TypeScript da aplicação (roles, rotas, entidades)
│   └── utils.ts                    # Utilitário cn() (clsx + tailwind-merge)
├── supabase/
│   ├── config.toml        # Configuração Supabase CLI local
│   ├── migrations/        # 10 migrations SQL (001-010)
│   ├── seed.sql           # Dados iniciais
│   └── .temp/             # Arquivos temporários do Supabase CLI
├── types/
│   └── motion.d.ts        # Declaração de tipos para motion/react
├── public/
│   ├── sw.js              # Service Worker (PWA offline)
│   ├── assets/            # Assets estáticos
│   ├── ícones PWA         # pwa-192x192.png, pwa-512x512.png, etc.
│   └── icon.svg
├── .env.example           # Exemplo de variáveis de ambiente
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Arquitetura geral da aplicação

### 3.1. Arquitetura de camadas

O Vixin segue uma arquitetura **monolítica frontend-centralizada** com backend como serviço (BaaS) via Supabase:

```
┌─────────────────────────────────────────────────────────┐
│  Camada de Apresentação (Next.js App Router + React)    │
│  ├── AppShell (layout, navegação, roteamento por rota)  │
│   ├── Páginas de módulo (Home, Comunicados, etc.)       │
│   └── Componentes UI (modais, formulários, ícones)      │
├─────────────────────────────────────────────────────────┤
│  Camada de Estado e Contexto (React Context)            │
│  ├── VizinSupabaseProvider (estado global + Supabase)   │
│  └── useVizinSupabase() (hook de acesso ao contexto)    │
├─────────────────────────────────────────────────────────┤
│  Camada de Serviços (Supabase Service Layer)            │
│  └── supabase-service.ts (funções CRUD por entidade)    │
├─────────────────────────────────────────────────────────┤
│  Camada de Dados (Supabase / PostgreSQL)                │
│  ├── Tabelas (condominiums, profiles, spaces, etc.)     │
│  ├── RLS (Row Level Security)                           │
│  ├── Triggers e funções SQL                             │
│  └── Auth (Supabase Auth)                               │
└─────────────────────────────────────────────────────────┘
```

### 3.2. Separação frontend / backend / banco

| Camada | Responsabilidade | Tecnologia | Onde está |
|--------|-----------------|------------|-----------|
| **Frontend** | UI, navegação, estado local, validação de formulários, chamadas à API | Next.js 15 + React 19 + Tailwind | `app/`, `components/`, `hooks/`, `lib/` |
| **Backend (BaaS)** | Autenticação, API REST/GraphQL sobre Postgres, Realtime, Storage | Supabase | `lib/supabase/`, `lib/services/supabase-service.ts` |
| **Banco de dados** | Armazenamento relacional, integridade, RLS, triggers | PostgreSQL (Supabase) | `supabase/migrations/`, `supabase/seed.sql` |

Não há servidor próprio (Node/Express/Python). Todo o backend é delegado ao Supabase. As funções de serviço em `supabase-service.ts` são chamadas diretamente do frontend (cliente browser), sem camada de API intermediária própria.

### 3.3. Fluxo de comunicação entre camadas

```
Usuário interage com a UI
        ↓
Componente chama função do contexto (useVizinSupabase)
        ↓
Contexto chama função em lib/services/supabase-service.ts
        ↓
Serviço chama cliente Supabase (createClient / getSupabaseBrowserClient)
        ↓
Supabase client faz requisição HTTP para a API do Supabase (REST)
        ↓
Supabase valida JWT, aplica RLS, executa no PostgreSQL
        ↓
Resultado retorna pelo mesmo caminho até a UI
```

### 3.4. Dualidade de contextos (descoberta importante)

O projeto possui **dois sistemas de contexto React**:

1. **`VizinSupabaseContext`** (`lib/vizin-supabase-context.tsx`) — Usado ativamente no fluxo principal (`app/page.tsx` → `VizinSupabaseProvider`). Conecta ao Supabase real, carrega dados do banco, gerencia autenticação real via `supabase.auth.onAuthStateChange`.

2. **`VizinContext` / `VizinProvider`** (`lib/vizin-context.tsx`) — Usa `localStorage` (`vizin_app_state_v1`) para persistência local, com dados mockados (`vizin-data.ts`). **Não é instanciado em nenhum ponto de entrada da aplicação** (`app/page.tsx` apenas envolve com `VizinSupabaseProvider`). É código morto / não utilizado no fluxo atual, mas mantido no repositório.

> **Status:** Código morto / não utilizado. Não há importação de `VizinProvider` ou `useVizin` em nenhum componente de página ou layout lido.

---

## 4. Principais componentes, módulos, serviços e funções

### 4.1. Contexto e estado global

**Arquivo:** `lib/vizin-supabase-context.tsx`

- `VizinSupabaseProvider` — Provedor de contexto com todo o estado da aplicação:
  - `hydrated`, `isAuthenticated`, `authScreen`, `setAuthScreen`
  - `activeRoute`, `setActiveRoute` (roteamento interno da aplicação)
  - `user` (ResidentUser), `profileLoaded`
  - `notices`, `visitors`, `reservations`, `occurrences`, `packages`, `invoices`
  - `spaces` (hardcoded: `['salao', 'churrasqueira', 'quadra', 'gourmet']`)
  - `notificationPrefs`, `privacyPrefs`
  - `toastMessage`
  - Funções de ação: `login`, `signup`, `logout`, `switchRole`, `updateUserProfile`, `showToast`, `markNoticeRead`, `publishNotice`, `deleteNotice`, `addVisitor`, `validateVisitorCode`, `markVisitorArrived`, `cancelVisitor`, `createReservation`, `cancelReservation`, `addOccurrence`, `updateOccurrence`, `addPackage`, `confirmPackagePickup`, `payInvoice`, `setNotificationPrefs`, `setPrivacyPrefs`, `refetch`
  - Hook: `useVizinSupabase()`

### 4.2. Camada de serviços Supabase

**Arquivo:** `lib/services/supabase-service.ts`

Funções organizadas por entidade:

| Grupo | Funções | Descrição |
|-------|---------|-----------|
| Auth | `signIn`, `signUp`, `signOut`, `getCurrentUser`, `getProfile`, `updateProfile`, `resetPassword` | Autenticação e perfil |
| Notices | `listNotices`, `publishNotice`, `deleteNotice`, `markNoticeRead` | Comunicados |
| Visitors | `listVisitors`, `addVisitor`, `validateVisitorCode`, `markVisitorArrived`, `cancelVisitor` | Visitantes |
| Reservations | `listReservations`, `createReservation`, `cancelReservation` | Reservas de espaços |
| Occurrences | `listOccurrences`, `addOccurrence`, `updateOccurrence` | Ocorrências |
| Packages | `listPackages`, `addPackage`, `confirmPackagePickup` | Encomendas |
| Invoices | `listInvoices`, `payInvoice` | Boletos/financeiro |
| Spaces | `listSpaces` | Espaços comuns |
| Preferences | `listNotificationPrefs`, `updateNotificationPrefs`, `listPrivacyPrefs`, `updatePrivacyPrefs` | Preferências |

### 4.3. Clientes Supabase

**Arquivos:** `lib/supabase/client.ts`, `lib/supabase/server.ts`

- `getSupabaseBrowserClient()` — Singleton do cliente browser (`createBrowserClient` do `@supabase/ssr`). Usa `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `createClient()` (server) — Cliente de servidor usando cookies do Next.js (`next/headers`). **Apenas leitura** (set/remove de cookies intencionalmente vazios).

### 4.4. Layout e navegação

**Arquivo:** `components/AppShell.tsx`

- Sidebar desktop com navegação por papel (Moradora/Portaria/Síndico)
- Bottom navigation mobile (5 abas)
- Role switcher (alternar Moradora/Portaria/Síndico)
- Roteamento interno via `setActiveRoute` → `renderPage()`
- Notifications drawer (avisos pendentes + comunicados)
- Global toast
- PWA install button

### 4.5. Páginas (módulos)

| Página | Arquivo | Rotas associadas (AppRoute) |
|--------|---------|------------------------------|
| Home / Dashboard | `HomePage.tsx` | `inicio` |
| Comunicados | `ComunicadosPage.tsx` | `comunicados`, `sindico-comunicados` |
| Visitantes | `VisitantesPage.tsx` | `visitantes`, `portaria-visitantes` |
| Reservas | `ReservasPage.tsx` | `reservas` |
| Ocorrências | `OcorrenciasPage.tsx` | `ocorrencias`, `sindico-ocorrencias` |
| Encomendas | `EncomendasPage.tsx` | `encomendas`, `portaria-encomendas` |
| Financeiro | `FinanceiroPage.tsx` | `financeiro` |
| Perfil | `PerfilPage.tsx` | `perfil` |
| Portaria | `PortariaPage.tsx` | `portaria-inicio`, `portaria-visitantes`, `portaria-encomendas` |
| Síndico | `SindicoPage.tsx` | `sindico-inicio` |

---

## 5. Padrões arquiteturais e boas práticas

| Padrão | Descrição | Onde está implementado |
|--------|-----------|----------------------|
| **React Context + Hook** | Estado global centralizado, acesso via `useVizinSupabase()` | `lib/vizin-supabase-context.tsx` |
| **Service Layer** | Funções de negócio isoladas dos componentes | `lib/services/supabase-service.ts` |
| **Row Level Security (RLS)** | Políticas de segurança no nível de linha do banco | `supabase/migrations/009_rls_policies.sql` |
| **Trigger updated_at** | Atualização automática de `updated_at` em todas as tabelas | Migration 001, 002, 003, etc. |
| **Auto-criação de perfil** | Trigger `handle_new_user` cria profile ao cadastrar auth.user | Migration 001 |
| **PWA** | Service Worker, manifest, instalação prompt | `public/sw.js`, `app/manifest.ts`, `hooks/usePWAInstall.ts` |
| **App Router (Next.js)** | Rotas baseadas em arquivo, single page.tsx raiz | `app/page.tsx`, `app/layout.tsx` |
| **TypeScript strict** | `strict: true` no tsconfig | `tsconfig.json` |
| **Singleton Supabase client** | Cliente browser em cache para evitar recriação | `lib/supabase/client.ts` |
| **Design tokens CSS** | Variáveis `--vizin-*` em `globals.css` | `app/globals.css` |
| **clsx + tailwind-merge** | Utilitário `cn()` para classes condicionais | `lib/utils.ts` |

---

## 6. Autenticação, autorização e gerenciamento de sessões

### 6.1. Provedor de auth

- **Supabase Auth** (exclusivo). Não há autenticação própria, JWT customizado, OAuth social, ou provedor alternativo.
- Arquivos: `lib/services/supabase-service.ts` (funções `signIn`, `signUp`, `signOut`, `getCurrentUser`), `lib/supabase/client.ts`.

### 6.2. Fluxo de autenticação

1. Usuário acessa `/` → `VizinRoot` verifica `isAuthenticated` do contexto.
2. Se não autenticado: exibe `LandingPage` → usuário clica "Entrar" → `AuthFlow` (login ou signup).
3. Login: `signIn(email, password)` + `selectedRole` (o role é apenas selecionado na UI, **não é usado na chamada de auth** — veja problema em 08).
4. Após login bem-sucedido: `supabase.auth.onAuthStateChange` dispara `loadProfile`, `loadAllData`, `loadPrefs`.
5. `setIsAuthenticated(true)`, `setAuthScreen('landing')`.
6. `AppShell` renderiza com base no `user.role`.

### 6.3. Sessão

- Persistência via cookies do Supabase (browser client).
- `supabase.auth.getSession()` verifica sessão existente na inicialização.
- `onAuthStateChange` reage a login/logout/token refresh.
- Logout: `signOut()` + limpeza do estado local do contexto.

### 6.4. Cadastro de usuário

- `signUp(email, password, options.data)` com metadata: `name`, `short_name`, `cpf`, `phone`, `condominium`, `block`, `apartment`.
- Trigger `handle_new_user` (migration 001) cria automaticamente o registro em `profiles` com `role = 'Moradora'` e `condominium_id = (SELECT id FROM condominiums LIMIT 1)`.
- O papel (role) só pode ser alterado posteriormente via `switchRole()` (atualiza o profile no banco e no estado local).

### 6.5. Recuperação de senha

- `resetPassword(email)` chama `supabase.auth.resetPasswordForEmail(email, { redirectTo: .../reset-password })`.
- No `AuthFlow.tsx`, o fluxo "Esqueci minha senha" é **simulado**: apenas define `forgotSent = true` e mostra um toast. Não chama `resetPassword` do serviço.
  > **Status:** Parcialmente implementado (função existe no serviço, mas o fluxo UI não a chama; apenas simula envio).

---

## 7. Integrações com serviços externos e APIs

| Serviço | Uso | Arquivo | Status |
|---------|-----|---------|--------|
| Supabase Auth | Login, cadastro, sessão, reset de senha | `lib/services/supabase-service.ts`, `lib/supabase/client.ts` | Implementado |
| Supabase Database (PostgreSQL) | Todas as operações CRUD | `lib/services/supabase-service.ts` | Implementado |
| Supabase Storage | Buckets configurados em migration 010 (apenas documentação SQL, políticas comentadas) | `supabase/migrations/010_storage_buckets.sql` | Não implementado (apenas planejado/documentado) |
| Supabase Realtime | Configurado em `config.toml` (`[realtime] enabled = true`) | `supabase/config.toml` | Não usado no código frontend (não há chamadas de canal/subscribe além do auth) |
| Google Gemini AI | `@google/genai` em `package.json` + `GEMINI_API_KEY` em `.env.example` | `package.json`, `.env.example` | Não usado no código (dependência instalada, sem imports) |
| Firebase | `firebase-tools` em devDependencies | `package.json` | Não usado |
| PWA / Service Worker | Cache offline, instalação | `public/sw.js`, `hooks/usePWAInstall.ts` | Implementado |
| Clipboard API | `navigator.clipboard.writeText()` para copiar códigos | Várias páginas | Implementado (com fallback para exibição do texto) |
| FileReader API | Leitura de imagens anexadas em ocorrências | `OcorrenciasPage.tsx` | Implementado |
| next/image | Exibição de imagens (base64 de FileReader) | `OcorrenciasPage.tsx` | Implementado |

> **Observação:** Não há integração com gateway de pagamento real (Stripe, PIX API, etc.). O "pagamento" de boleto apenas altera o status para `Pago` no banco. Não há envio real de e-mail (SMTP não configurado no código, apenas em `config.toml` como opção local de desenvolvimento).

---

## 8. Configurações de ambiente

Arquivo `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role-somente-servidor
APP_URL=http://localhost:3000
GEMINI_API_KEY=MY_GEMINI_API_KEY
```

- `.env*` está no `.gitignore` (exceto `.env.example`), então não há valores reais no repositório.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` é referenciado no código (`client.ts`, `server.ts`) mas não está no `.env.example` — possível inconsistência.
- `SUPABASE_SERVICE_ROLE_KEY` está no `.env.example` mas **não é usada em nenhum arquivo-fonte** lido (apenas `ANON_KEY`/`PUBLISHABLE_KEY` são usadas).

---

## 9. Build e deploy

- `next.config.ts` define `output: 'standalone'` — otimizado para deploy em contêiner/Vercel.
- `transpilePackages: ['motion']` — necessário para animações.
- `eslint.ignoreDuringBuilds: true` — lint não bloqueia o build.
- `typescript.ignoreBuildErrors: false` — erros de TS bloqueiam o build.
- Headers customizados para `/sw.js` (no-cache).
- Deploy recomendado: Vercel (per `README.md`). Docker documentado no `README.md`.

---

## 10. Arquivos de referência

- `package.json`
- `next.config.ts`
- `tsconfig.json`
- `eslint.config.mjs`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/services/supabase-service.ts`
- `lib/vizin-supabase-context.tsx`
- `supabase/migrations/001_initial_schema.sql` a `010_storage_buckets.sql`
- `supabase/config.toml`
- `public/sw.js`
- `app/manifest.ts`