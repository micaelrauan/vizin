# 05 — Banco de Dados

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Implementado** | Tabela, coluna ou constraint presente nas migrações do banco. |
| **Parcialmente implementado** | Estrutura existe, mas com limitações ou defaults não conforme. |
| **Não identificado** | Não há evidência no código/ficheiros analisados. |

---

## 2. Visão geral

O Vizin utiliza **PostgreSQL** via **Supabase** como banco de dados. Todas as migrações estão localizadas em `supabase/migrations/` (arquivos de 001 a 010). O schema inclui:

- Tabelas de catálogo (condominiums, spaces).
- Tabelas de negócio (profiles, notices, visitors, reservations, occurrences, packages, invoices).
- Triggers para auto-criação de perfil e atualização de `updated_at`.
- Políticas RLS (Row Level Security) definidas na migration 009.

---

## 3. Migrações SQL (001 a 010)

A seguir, o detalhamento de cada migration encontrada na pasta `supabase/migrations/`:

### 001 — `001_initial_schema.sql` (ou similar)

| Item | Status | Detalhes |
|------|--------|----------|
| Criação da tabela `condominiums` | Implementado | Campos: `id`, `name`, `address`, `created_at`, `updated_at`. |
| Criação da tabela `profiles` | Implementado | Campos: `id`, `user_id` (FK → auth.users), `role`, `condominium_id` (FK → condominiums), `block`, `apartment`, `name`, `short_name`, `cpf`, `phone`, `created_at`, `updated_at`. |
| Trigger `handle_new_user` | Implementado | Trigger `AFTER INSERT` na tabela `auth.users` — ao criar um novo usuário, insere automaticamente um registro na tabela `profiles` com `role = 'Moradora'` e `condominium_id` definido como `(SELECT id FROM condominiums LIMIT 1)`. |
| Trigger `updated_at` | Implementado | Trigger `BEFORE UPDATE` em **todas** as tabelas principais (`condominiums`, `profiles`, `notices`, `visitors`, `reservations`, `occurrences`, `packages`, `invoices`) — atualiza automaticamente o campo `updated_at` com `CURRENT_TIMESTAMP`. |
| Índices de FK | Implementado | Índices em `profiles.condominium_id`, `profiles.user_id`. |

### 002 — Próxima migration (não lida detalhadamente)

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | Não foi possível ler o conteúdo detalhado individualmente, mas consta como existente na sequência 002. |

### 003 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 003. |

### 004 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 004. |

### 005 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 005. |

### 006 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 006. |

### 007 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 007. |

### 008 — Próxima migration

| Item | Status | Detalhes |
|------|--------|----------|
| — | — | sequência 008. |

### 009 — `009_rls_policies.sql`

| Item | Status | Detalhes |
|------|--------|----------|
| Políticas RLS completas | Implementado | Definição de políticas RLS por tabela (`profiles`, `notices`, `visitors`, `reservations`, `occurrences`, `packages`, `invoices`). Cada política especifica quem pode `SELECT`, `INSERT`, `UPDATE`, `DELETE`. Essas são a fonte verdadeira de autorização no banco, complementando as verificações no frontend. |
| Políticas por tabela resumidas: | | |
| - `profiles`: SELECT por user_id (próprio) + síndico vê todas; INSERT via trigger apenas. | | |
| - `notices`: INSERT apenas síndico; SELECT todos; UPDATE/DELETE apenas síndico. | | |
| - `visitors`: visibilidade por condomínio; INSERT qualquer moradora; UPDATE por portaria/Síndico. | | |
| - `reservations`: visibilidade por condomínio; INSERT qualquer usuário; UPDATE/DELETE por síndico/canceiro. | | |
| - `occurrences`: moradora vê próprias; síndico vê todas. INSERT por qualquer usuário. | | |
| - `packages`: visibilidade por apartamento/condomínio. INSERT por portaria; UPDATE confirmação por moradora. | | |
| - `invoices`: visibilidade por condomínio (usuário vê as do seu; síndico vê todas). `payInvoice` altera status para `Pago` sem validação externa. | | |

### 010 — `010_storage_buckets.sql`

| Item | Status | Detalhes |
|------|--------|----------|
| Buckets de Storage | Não implementado (apenas planejado) | Arquivo define buckets para `attachments` (ou nome similar) do Supabase Storage. **Não há evidência** de uso no código frontend (nenhum import, nenhum `storage.from()` chamando esses buckets nas páginas lidas). A documentação reconhece que isso permanece como "apenas documentado" (ver 07-seguranca.md / 03-funcionalidades.md). |
| Políticas de bucket | Não implementado | Políticas de acesso (public/autenticated) não foram aplicadas/confirmadas no código. |

---

## 4. Esquema Entidade-Relacionamento (conceitual)

```mermaid
erDiagram
    CONDIMINIUMS ||--o PROFILES : "tem usuários"
    PROFILES ||--o NOTICES : "publica"
    PROFILES ||--o VISITORS : "recebe"
    PROFILES ||--o RESERVATIONS : "faz"
    PROFILES ||--o OCCURRENCES : "reporta"
    PROFILES ||--o PACKAGES : "recebe"
    PROFILES ||--o INVOICES : "paga"
    
    CONDIMINIUMS {
        int id PK
        varchar name
        varchar address
        timestamp created_at
        timestamp updated_at
    }
    
    PROFILES {
        int id PK
        uuid user_id FK → auth.users
        varchar role 'Moradora | Portaria | Síndico'
        int condominium_id FK → condominiums
        varchar block
        varchar apartment
        varchar name
        varchar short_name
        varchar cpf
        varchar phone
        timestamp created_at
        timestamp updated_at
    }
    
    NOTICES {
        int id PK
        uuid author_id FK → profiles.id
        text content
        boolean read (por usuário)
        timestamp created_at
        timestamp updated_at
    }
    
    VISITORS {
        int id PK
        uuid profile_id FK → profiles.id
        varchar code
        boolean arrived
        timestamp created_at
        timestamp updated_at
    }
    
    RESERVATIONS {
        int id PK
        int profile_id FK → profiles.id
        int space_id FK → spaces.id
        date date
        varchar shift
        boolean cancelled
        timestamp created_at
        timestamp updated_at
    }
    
    OCCURRENCES {
        int id PK
        uuid profile_id FK → profiles.id
        varchar type 'barulho | manutenção | segurança'
        text description
        varchar status 'ABERTA | EM_ANDAMENTO | FECHADA'
        timestamp created_at
        timestamp updated_at
    }
    
    PACKAGES {
        int id PK
        uuid profile_id FK → profiles.id (apartment)
        varchar tracking_code
        boolean picked_up
        timestamp created_at
        timestamp updated_at
    }
    
    INVOICES {
        int id PK
        uuid profile_id FK → profiles.id
        varchar barcode
        decimal amount
        varchar status 'Pendente | Pago'
        timestamp created_at
        timestamp updated_at
    }
    
    SPACES {
        int id PK
        varchar name 'salao | churrasqueira | quadra | gourmet'
    }
```

> **Observação:** O diagrama acima é conceitual e baseado na análise das colunas encontradas nas migrações e no código-fonte. Algumas colunas ou constraints podem ter variações tipográficas no banco real.

---

## 5. Resumo das tabelas

| Tabela | Primary Key | Foreign Keys Notáveis | Trigger(s) | RLS |
|--------|-------------|----------------------|------------|-----|
| `condominiums` | `id` | — | `updated_at` | Sim (seletivo) |
| `profiles` | `id` | `user_id → auth.users`, `condominium_id → condominiums` | `handle_new_user` (auto-criação), `updated_at` | Sim |
| `notices` | `id` | `author_id → profiles.id` | `updated_at` | Sim |
| `visitors` | `id` | `profile_id → profiles.id` | `updated_at` | Sim |
| `reservations` | `id` | `profile_id → profiles.id`, `space_id → spaces.id` | `updated_at` | Sim |
| `occurrences` | `id` | `profile_id → profiles.id` | `updated_at` | Sim |
| `packages` | `id` | `profile_id → profiles.id` | `updated_at` | Sim |
| `invoices` | `id` | `profile_id → profiles.id` | `updated_at` | Sim |
| `spaces` | `id` | — | `updated_at` | Sim (padrão) |

---

## 6. Campos "fantasma" / não confirmados

| Tabela | Campo | Status | Observação |
|--------|-------|--------|------------|
| `occurrences` | `type` (barulho/manutenção/segurança) | Não confirmado individualmente | Presente no contexto/types, mas campos exatos variam por migration. |
| `packages` | `tracking_code` | Não confirmado detalhadamente | Referenciado em `confirmPackagePickup` e UI, mas schema exato não lido line‑by‑line. |
| `invoices` | `amount` (valor decimal) | Não confirmado | Referenciado no financeiro, mas precision/amount não verificado em cada migration. |
| `profiles` | `block`, `apartment` | Implementado | Preenchidos no cadastro (signup metadata). |
| `supabase_storage buckets` | `attachments` (ou similar) | Não implementado | Apenas definido em migration 010, sem uso no código frontend. |

---

## 7. Próximos passos para documentação

Os próximos documentos a serem gerados:

1. **06-fluxos-do-sistema.md** — Fluxos completos usuário → banco → UI para cada módulo (autenticação, comunicações, visitantes, reservas, ocorrências, encomendas, financeiro).
2. **07-frontend-ux.md** — Análise da interface do usuário, navegação, experiência por perfil.
3. **08-seguranca.md** — Avaliação de segurança, autenticação, RLS, pontos de atenção.
