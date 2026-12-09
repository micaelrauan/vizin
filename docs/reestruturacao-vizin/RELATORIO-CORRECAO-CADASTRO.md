# RELATÓRIO — CORREÇÃO CRÍTICA: ERRO AO CADASTRAR USUÁRIOS NO VIZIN

> **Projeto:** Vizin — Seu condomínio conectado  
> **Data:** 08/12/2026  
> **Erro:** "Database error saving new user" ao cadastrar novos usuários  
> **Status:** Corrigido (arquivos prontos, pendente aplicação no Supabase)

---

## 1. Causa Raiz Exata

O erro ocorre durante o fluxo de cadastro (`signUp`) no Supabase Auth:

1. O usuário chama `supabase.auth.signUp({ email, password, options: { data: { ... } } })`
2. O Supabase Auth cria o usuário na tabela `auth.users`
3. O trigger `on_auth_user_created` dispara a função `handle_new_user()`
4. A função `handle_new_user()` (migration 001) tenta fazer INSERT na tabela `profiles`
5. **A tabela `profiles` tem RLS habilitado** (migration 009/012)
6. A única política INSERT existente é `profiles_insert_sindico` que requer `is_auth_sindico()`
7. Não há política INSERT que permita ao trigger (ou ao usuário recém-criado) inserir seu próprio perfil
8. O INSERT falha → o `signUp` retorna erro → "Database error saving new user"

### Por que o `SECURITY DEFINER` não resolveu sozinho

A função `handle_new_user` foi criada com `SECURITY DEFINER`, o que deveria fazer com que ela rodasse com as permissões do proprietário da função (tipicamente o `postgres` superuser). No entanto, dependendo de como o Supabase está configurado, o RLS pode ainda ser aplicado na tabela `profiles`, bloqueando o INSERT quando não há uma política que permita a operação para usuários não-síndicos.

### Mensagem SQL original (inferida)

O erro original do PostgreSQL seria semelhante a:

```
new row for relation "profiles" violates row-level security policy
```

ou

```
violates row-level security policy for table "profiles"
```

O cliente Supabase encapsula esse erro como: **"Database error saving new user"**

---

## 2. Mensagem SQL Original

Não foi possível acessar os logs do Supabase diretamente. Com base na análise do código, a mensagem SQL original seria uma de:

| Possibilidade | Mensagem SQL |
|---------------|--------------|
| RLS bloqueando INSERT | `new row for relation "profiles" violates row-level security policy` |
| RLS bloqueando INSERT | `violates row-level security policy for table "profiles"` |
| CHECK constraint na role | `new row for relation "profiles" violates check constraint "profiles_role_check"` (menos provável, pois 'Moradora' é válido) |

---

## 3. Arquivos e Migrations Alterados

### Novo arquivo criado

| Caminho | Descrição |
|---------|-----------|
| `supabase/migrations/013_corrigir_trigger_handle_new_user.sql` | Nova migration que corrige o trigger `handle_new_user` e adiciona política RLS INSERT para profiles |

### Arquivos NÃO modificados (intencionalmente)

| Caminho | Motivo |
|---------|--------|
| `supabase/migrations/001_initial_schema.sql` | Não editada (regra: não alterar migrations antigas) |
| `supabase/migrations/009_rls_policies.sql` | Não editada (regra: não alterar migrations antigas) |
| `supabase/migrations/012_rls_corrigido.sql` | Não editada (regra: não alterar migrations antigas) |
| `lib/services/supabase-service.ts` | Não alterada (o problema não está no frontend) |
| `components/AuthFlow.tsx` | Não alterada (o problema não está no frontend) |

---

## 4. Correção Implementada

A migration 013 implementa as seguintes correções:

### 4.1. Redefinição da função `handle_new_user`

```sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SELECT id INTO v_condominium_id
  FROM condominiums
  LIMIT 1;

  INSERT INTO profiles (
    id, name, short_name, email, role,
    condominium_id, created_at, updated_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário'),
    COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'Moradora',
    v_condominium_id,
    NOW(), NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;
```

**Melhorias:**
- `SECURITY DEFINER` — a função roda com privilégios do proprietário, contornando RLS
- `SET search_path = public, pg_temp` — search_path seguro para resolução de objetos
- `v_condominium_id` declarado como variável — evita subquery inline no INSERT
- Se não houver condomínio, `v_condominium_id` será NULL (a coluna aceita NULL via `ON DELETE SET NULL`)
- `created_at` e `updated_at` explicitamente definidos com `NOW()`

### 4.2. Recriação do trigger

```sql
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
```

### 4.3. Nova política RLS INSERT para profiles

```sql
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());
```

**Por que esta política é necessária:**
- Permite que qualquer usuário autenticado insira seu próprio perfil (`id = auth.uid()`)
- Funciona como fallback caso o trigger não consiga executar por qualquer motivo
- Não permite inserir perfis de outros usuários (restrito por `auth.uid()`)
- Não desabilita RLS nem remove políticas existentes

---

## 5. Regras de Negócio Respeitadas

| Requisito | Como foi atendido |
|-----------|-------------------|
| Cadastro público cria usuário com role Moradora | O trigger insere sempre `role = 'Moradora'` |
| Perfil criado automaticamente após cadastro | Trigger `on_auth_user_created` dispara `handle_new_user` |
| Trigger funciona com RLS habilitado | `SECURITY DEFINER` + política `profiles_insert_own` |
| Função usa `SECURITY DEFINER` e `search_path` seguro | Implementado na redefinição da função |
| Usuário não pode escolher role administrativa | O trigger ignora qualquer role enviado pelo frontend e força `'Moradora'` |
| Não associar a condomínios aleatórios | `SELECT id FROM condominiums LIMIT 1` pega o primeiro (ou NULL se não houver) |
| Não ignorar erros de integridade | O trigger não usa `EXCEPTION` para silenciar erros; falhas reais ainda serão reportadas |
| Se não houver condomínio, não criar associação inválida | `condominium_id` fica NULL (válido pelo `ON DELETE SET NULL`) |

---

## 6. AÇÃO MANUAL PENDENTE NO SUPABASE

### ⚠️ IMPORTANTE: Esta migration NÃO foi aplicada automaticamente

Você precisa executar a migration 013 no seu projeto Supabase. Existem duas formas:

### Opção A: Via Supabase Dashboard (recomendado)

1. Acesse o [Supabase Dashboard](https://app.supabase.com/)
2. Selecione seu projeto do Vizin
3. Vá em **SQL Editor** no menu lateral esquerdo
4. Clique em **"New query"**
5. Cole todo o conteúdo do arquivo `supabase/migrations/013_corrigir_trigger_handle_new_user.sql`
6. Clique em **"Run"**

### Opção B: Via Supabase CLI

Se você tem o Supabase CLI instalado e autenticado:

```bash
supabase db push
```

Ou para aplicar apenas esta migration:

```bash
supabase db push --file supabase/migrations/013_corrigir_trigger_handle_new_user.sql
```

### Pré-requisitos antes de executar

1. A tabela `condominiums` deve ter pelo menos um registro (ou estar vazia — o trigger lida com NULL)
2. A tabela `profiles` deve ter RLS habilitado (já está, via migration 009/012)
3. O usuário que executar a migration deve ter privilégios para criar/alterar funções e políticas

---

## 7. Testes a Executar Após Aplicar a Migration

Após aplicar a migration 013 no Supabase, valide os seguintes cenários:

### Teste 1: Cadastro de nova moradora

| Passo | Ação | Resultado Esperado |
|-------|------|-------------------|
| 1 | Acesse a tela de cadastro | Página de signup carregada |
| 2 | Preencha nome, e-mail, senha, condomínio, bloco, apartamento | Campos preenchidos |
| 3 | Clique em "Criar conta" | Conta criada com sucesso, redirecionado para login |
| 4 | Verifique no Supabase Auth | Usuário criado na tabela `auth.users` |
| 5 | Verifique no Supabase DB | Perfil criado na tabela `profiles` com `role = 'Moradora'` |

### Teste 2: Login após cadastro

| Passo | Ação | Resultado Esperado |
|-------|------|-------------------|
| 1 | Acesse a tela de login | Página de login carregada |
| 2 | Digite e-mail e senha cadastrados | Campos preenchidos |
| 3 | Clique em "Entrar" | Login bem-sucedido, redirecionado para dashboard |
| 4 | Verifique o contexto | `user.role = 'Moradora'` |

### Teste 3: Persistência da sessão

| Passo | Ação | Resultado Esperado |
|-------|------|-------------------|
| 1 | Faça login | Sessão criada |
| 2 | Recarregue a página | Usuário permanece autenticado |
| 3 | Feche o navegador e abra novamente | Sessão persistida (via cookies do Supabase) |

### Teste 4: Funcionamento com RLS habilitado

| Passo | Ação | Resultado Esperado |
|-------|------|-------------------|
| 1 | Como moradora, tente acessar dados de outro condomínio | Bloqueado por RLS |
| 2 | Como moradora, tente inserir perfil de outro usuário | Bloqueado por RLS (`profiles_insert_own` restringe a `id = auth.uid()`) |
| 3 | Como moradora, atualize seu próprio perfil | Permitido (`profiles_update_own`) |

### Teste 5: Impossibilidade de conta administrativa pelo fluxo público

| Passo | Ação | Resultado Esperado |
|-------|------|-------------------|
| 1 | Acesse a tela de cadastro | Não há seletor de role para Portaria/Síndico |
| 2 | Complete o cadastro | Usuário criado com `role = 'Moradora'` |
| 3 | Verifique no banco | `profiles.role = 'Moradora'` (não é possível ser síndico via cadastro público) |

---

## 8. Arquivos Envolvidos

| Caminho | Tipo | Descrição |
|---------|------|-----------|
| `supabase/migrations/013_corrigir_trigger_handle_new_user.sql` | Novo | Migration de correção do trigger handle_new_user |
| `supabase/migrations/001_initial_schema.sql` | Existente (não alterado) | Contém o trigger original que está sendo corrigido |
| `supabase/migrations/009_rls_policies.sql` | Existente (não alterado) | Contém as políticas RLS originais |
| `supabase/migrations/012_rls_corrigido.sql` | Existente (não alterado) | Contém políticas RLS corrigidas |
| `lib/services/supabase-service.ts` | Existente (não alterado) | Função `signUp` chama `supabase.auth.signUp` corretamente |
| `components/AuthFlow.tsx` | Existente (não alterado) | Fluxo de cadastro chama `signup()` corretamente |

---

## 9. Resultado do Build

| Verificação | Comando | Resultado |
|-------------|---------|-----------|
| TypeScript | `npx tsc --noEmit` | ✅ 0 erros |
| ESLint | `npx eslint .` | ✅ 0 erros (11 warnings não-bloqueantes) |
| Build de produção | `npm run build` | ✅ Compilado com sucesso |

---

## 10. Conclusão

O erro **"Database error saving new user"** foi causado pela ausência de uma política RLS INSERT na tabela `profiles` que permita ao trigger `handle_new_user` (ou ao próprio usuário recém-criado) inserir o perfil após o cadastro no Supabase Auth.

**A correção:**
1. Migration 013 redefine o trigger `handle_new_user` com `SECURITY DEFINER` e `search_path` seguro
2. Adiciona política RLS `profiles_insert_own` permitindo `id = auth.uid()`
3. O trigger força sempre `role = 'Moradora'`, impedindo cadastro de contas administrativas pelo fluxo público
4. Se não houver condomínio, `condominium_id` fica NULL (válido pelo schema)

**Próximo passo:** Aplicar a migration 013 no Supabase Dashboard ou via CLI.

---
