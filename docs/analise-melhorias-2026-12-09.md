# Análise Vizin — O que pode ser melhorado

> **Data:** 09/12/2026
> **Base:** leitura do código-fonte, migrações SQL (001–013), `config.toml`, `seed.sql` e docs do projeto
> **Comparação:** auditoria de 08/12 (`docs/auditoria-vizin/`) já foi executada; este documento foca no que **continua aberto ou surgiu depois** da reestruturação
> **Esforço:** S = poucas horas · M = 1–3 dias · L = 1 semana+

---

## Resumo em uma linha

O app está visualmente pronto e a reestruturação resolveu a autorização de papel no cliente, mas **três fluxos principais estão quebrados agora** (publicar comunicado, criar ocorrência, recuperar senha) e **a segurança do banco ainda tem duas brechas sérias** (qualquer morador pode virar síndico; políticas antigas vazam CPF e códigos de encomenda).

---

## O que já está bem (não mexer)

- **RLS habilitado nas 13 tabelas**, nenhuma esquecida.
- **Nenhuma chave secreta no browser**: `lib/supabase/client.ts` usa só publishable/anon.
- **Papel (role) vem do banco**, não da UI — seletor de papel removido do login e do perfil.
- **Escrita restrita por papel no banco** para comunicados, faturas, ocorrências e encomendas.
- **Sem credenciais no Git**: `.gitignore` cobre `.env*` (só `.env.example` é versionado).
- **Boas práticas de UI**: alvos de toque de 44px, `aria-label` nos botões de ícone, toast com `role="status"`, `lang="pt-BR"`, manifest/viewport corretos.

---

## P0 — Está quebrado agora (o usuário percebe)

### 1. Publicar comunicado sempre falha — `M`
`lib/services/supabase-service.ts:161-171` envia só `title, category, summary, full_text, important`, mas `supabase/migrations/003_notices.sql:7-8` exige `condominium_id NOT NULL` e `author_id NOT NULL`. O banco recusa o insert e o erro é engolido (`lib/vizin-supabase-context.tsx:443` → `.catch(() => {})`), então o síndico clica em "Publicar" e **nada acontece, sem mensagem**.
**Correção:** buscar o profile autenticado (como já faz `addVisitor`) e preencher `condominium_id` e `author_id`.

### 2. Criar ocorrência sempre falha — `M`
`supabase-service.ts:492` grava `images`, mas **nenhuma migração cria essa coluna** (`005_occurrences.sql:5-17` não tem; `011_campos_ausentes.sql` só adiciona `updated_by`/`updated_at_label`). O PostgREST responde "coluna não existe" e a ocorrência não é criada. As imagens ficam em base64 na memória e nunca sobem para o Storage (policies do `010` estão comentadas).
**Correção:** migration `ALTER TABLE occurrences ADD COLUMN images JSONB` (ou subir para bucket com policy real) + regenerar types.

### 3. Recuperação de senha não envia nada, mas mostra "enviado" — `M`
`components/AuthFlow.tsx:120` usa `const supabase = (window as any).supabase`, e **esse global nunca é criado em lugar nenhum**. Como `if (supabase)` é falso, o e-mail nunca é enviado, mas a linha 127–128 marca `forgotSent = true` e mostra *"Instruções enviadas para…"*. A linha 118 (`await signup && signup`) é resto de código sem efeito.
Além disso: **não existe a rota `/reset-password`** (`app/` só tem `page.tsx`) e nada no app trata o evento de recuperação (`PASSWORD_RECOVERY`/`#access_token`), então mesmo com o e-mail enviado o link não teria onde cair.
**Correção:** chamar `resetPassword` do serviço (`supabase-service.ts:131-137`) já importado, criar `app/reset-password/page.tsx` e tratar a sessão de recuperação; confirmar no painel do Supabase que o domínio de produção está na lista de redirects.

### 4. Síndico sem navegação inferior no celular — `S`
`components/AppShell.tsx:69-76` define **6 itens** em `SINDICO_NAV`, mas a barra inferior é `grid grid-cols-5` (linha 283) → o sexto item quebra a linha.
**Correção:** usar `grid-cols-{n}` dinâmico ou reduzir para 5 abas (mover "Ocorrências" para dentro do painel).

### 5. Botão "Ver apresentação" leva a tela branca — `S`
`AuthFlow.tsx:216` faz `setAuthScreen('splash')`, e `AuthFlow.tsx:63-65` retorna `null` para `splash`. A tela fica vazia. (O mesmo estado inicial explica um flash de tela branca antes do listener de auth carregar.)
**Correção:** `splash` deve renderizar `LandingPage`, ou o botão deve apontar para `landing`.

### 6. "Lido" do comunicado nunca persiste — `S`
`supabase-service.ts:186` insere em `notice_reads`, mas **nada nunca lê essa tabela** (`listNotices` faz `select('*')` só em `notices`; `mapNoticeToItem` fixa `read: false` em `lib/vizin-supabase-context.tsx:180`). Resultado: ao recarregar, tudo volta a aparecer como não lido e o contador da sidebar sempre mostra o total.
**Correção:** join/`in()` com `notice_reads` do usuário no `listNotices` e mapear o `read` real.

### 7. `seed.sql` aborta por FK — `S`
`supabase/seed.sql:38-42` e `:70-74` referenciam `author_id`/`profile_id` de profiles que **o seed não insere em lugar nenhum** → falha na primeira inserção.
**Correção:** inserir os `profiles` (ligados a `auth.users`) antes de `notices`/`invoices`.

---

## P1 — Segurança (fazer antes de qualquer usuário real)

### 8. Qualquer morador pode virar síndico (escalada de privilégio) — `M`
`012_rls_corrigido.sql:80-85` permite ao usuário atualizar a própria linha **sem restrição de coluna**: um `PATCH /rest/v1/profiles` com `{"role":"Síndico"}` passa. A trava existente está só no cliente (`supabase-service.ts:114-119`, `vizin-supabase-context.tsx:393-396`). Virar síndico dá escrita total em comunicados, faturas e ocorrências, além de criar condomínios.
**Correção:** trigger `BEFORE UPDATE ON profiles` que bloqueia mudança de `role` e `condominium_id` (exceto para síndico), e `REVOKE UPDATE (role, condominium_id)`.

### 9. Políticas antigas nunca foram removidas (DROP com nome errado) — `M`
A `012` dropa `"profiles_select_own"` (linha 65), mas a policy real criada na `009` chama-se **`profiles_select_own_and_condominium`** (`009:106`) — continua ativa. Mesmo erro com `packages_select_condominium` (`009:317`, dropado como `"packages_select_own_or_staff"` em `012:262`) e `profiles_insert_sindico` (`009:122`, sem DROP).
**Efeito prático (LGPD):** todo morador autenticado lê **CPF e telefone de todos do condomínio** e vê **todos os pacotes, com o código de retirada** (`select('*')` em `supabase-service.ts:547-555`, código exibido em `AppShell.tsx:379`).
**Correção:** migration nova com `DROP POLICY IF EXISTS` usando os nomes corretos + verificação (`SELECT policyname FROM pg_policies`) antes e depois.

### 10. Cadastro aberto, sem confirmação de e-mail, e todo mundo cai no 1º condomínio — `M`
`config.toml:226 enable_confirmations = false` (conta ativa sem confirmar e-mail) + `013_corrigir_trigger_handle_new_user.sql:18-21` usa `SELECT id FROM condominiums LIMIT 1` (sem `ORDER BY`) → qualquer pessoa cria conta e ganha acesso de moradora ao condomínio seed, lendo comunicados, CPF de visitantes, códigos e faturas.
**Correção:** habilitar confirmação de e-mail, resolver `condominium_id` por um identificador enviado no cadastro, falhar (não adivinhar) quando não houver correspondência.

### 11. Dados do cadastro são descartados — `M`
`supabase-service.ts:43-54` envia `cpf, phone, condominium, block, apartment` nos metadados, mas o trigger (`013:37-41`) só grava `name, short_name, email, role, condominium_id`. O perfil nasce **sem CPF, bloco e apartamento**, e o campo "Condomínio" do formulário é ignorado. A UI ainda preenche CPF fake `000.000.000-00` por padrão (`AuthFlow.tsx:53,99-100`).
**Correção:** gravar os campos no `INSERT` do trigger e validar formato; remover os valores fake pré-preenchidos.

### 12. Códigos de acesso previsíveis e sem limite de tentativas — `M`
`supabase-service.ts:235` (`VZ-` + 4 dígitos), `:481` (`#O-` + 4 dígitos) e `:585` (3 dígitos) usam `Math.random()` — **900 a 9.000 combinações**, sem `UNIQUE` no banco (`006_packages.sql`, `005_occurrences.sql`) e sem contagem de tentativas.
**Correção:** `crypto.getRandomValues`/nanoid com 8+ caracteres, `UNIQUE` + retry em caso de colisão, e limite de tentativas por código (banco ou função RPC).

### 13. Log de auditoria forjável e nunca usado — `M`
`audit_log` e `fn_audit_log()` foram criados na `011`, mas **nada os chama** (nenhum trigger, nenhum código). A policy de insert é `WITH CHECK (true)` (`011:95-98`) e a função é `SECURITY DEFINER` **sem `SET search_path`** e sem `REVOKE` — qualquer autenticado pode inserir linhas no "log".
**Correção:** `SET search_path`, `REVOKE ... FROM PUBLIC, anon`, `WITH CHECK (profile_id = auth.uid())`, e ligar a função a triggers das tabelas sensíveis (faturas, papéis, ocorrências).

### 14. Escrita entre condomínios não bloqueada por constraint — `M`
`012:208-215` (`reservations_insert_own`) só confere o condomínio do usuário: nada impede um `space_id` de **outro** condomínio. Igual em `invoices_insert_sindico` (`profile_id` de outro tenant) e `notices_insert_sindico` (`author_id`).
**Correção:** trigger `BEFORE INSERT/UPDATE` conferindo que as FK relacionadas têm o mesmo `condominium_id`.

---

## P2 — Confiabilidade e experiência

### 15. Erros engolidos em toda a cadeia — `M`
`vizin-supabase-context.tsx` usa `.catch(() => {})` em quase toda mutação (linhas 443, 450, 455, 475, 481, 497, 503, 509, 515, 523) e `catch { /* Ignore */ }` na carga (248, 273, 286). Se o banco recusar (RLS, rede, constraint), **o usuário não recebe nenhuma mensagem** — o botão só "não faz nada".
**Correção:** mostrar `showToast(msg, 'erro')` em toda mutação e expor `dataError` no contexto.

### 16. Sem estado de carga/erro nos dados — `M`
O contexto não expõe flag de carregamento das listas: se a primeira carga falhar, as páginas mostram **listas vazias** como se não houvesse nada.
**Correção:** `dataLoading`/`dataError` no contexto + esqueleto/estado de erro nas páginas.

### 17. Dados fixos no código — `S`
- `vizin-supabase-context.tsx:165` → nome do condomínio sempre **"Residencial Jardim"**.
- `AppShell.tsx:234` → síndico sempre aparece como **"Carlos Mendes"**; `:239` → "Guarita 01".
- `vizin-supabase-context.tsx:204` → `residentName: "Apto <uuid>"` (mostra o UUID do usuário como apartamento).
- `vizin-supabase-context.tsx:205` → `isOwn: true` fixo, o que quebra a lógica de "cancelar reserva de outro".
- `vizin-supabase-context.tsx:578` → espaços hardcoded (`salao, churrasqueira, quadra, gourmet`) enquanto `listSpaces()` existe e nunca é chamado; o estado `spaces` (linha 137) também nunca é preenchido.

### 18. Preferências de notificação não fazem nada — `M`
Existem 7 toggles (`notification_prefs`, `privacy_prefs`) gravados por `PerfilPage`, mas **nenhum componente lê esses valores** e não há nenhum envio no projeto: zero realtime (`postgres_changes`/`.channel()`), zero e-mail, zero push. A "Central de avisos" (`AppShell.tsx:319-407`) mostra só pacotes pendentes + 3 comunicados locais.
**Correção:** implementar Realtime + Web Push (PWA já instalável) ou remover/esconder os toggles para não criar expectativa falsa.

### 19. Toda ação recarrega tudo — `M`
Cada mutação chama `handleRefetch()` = `loadProfile` + 6 listas + 2 prefs (**9 consultas**) para atualizar um item. Somado ao duplo carregamento inicial (`onAuthStateChange` + `getSession` ambos carregam, `vizin-supabase-context.tsx:307-336`).
**Correção:** atualização otimista do item no estado local (já existe padrão em `handleConfirmPackagePickup`) e deduplicar o carregamento inicial.

### 20. Sem endereço por página — `M`
A navegação é estado interno (`activeRoute` + `setActiveRoute`, `AppShell.tsx:118-155`): **não há URL por seção**, então botão "voltar" do navegador não funciona, não dá para compartilhar um link (`/financeiro`), e voltar de uma seção recarrega o app. Também não existe rota `/reset-password`.
**Correção:** usar rotas reais do App Router (`app/(app)/financeiro/page.tsx`) com o shell como layout.

### 21. Dados sensíveis em risco de exibição — `M` (já listado no item 9)
CPF/documento de visitantes vem em `select('*')` e é exibido para todo o condomínio. Para LGPD: mascarar (`LEFT(document,3)||'***'`) ou restringir SELECT ao responsável/portaria/síndico.

---

## P3 — Qualidade de código e projeto

| # | Item | Onde | Correção | Esforço |
|---|------|------|----------|---------|
| 22 | Tipos nunca usados: `lib/supabase/types.ts` (509 linhas) não é importado em lugar nenhum; serviços usam `any` | `supabase-service.ts:73,84,143...` | `createBrowserClient<Database>` + regenerar types (`supabase gen types`) | M |
| 23 | **Zero testes e zero CI** (nenhum arquivo `*.test.*`, nenhum jest/vitest/playwright) | raiz | Vitest nos serviços + Playwright nos 3 fluxos críticos (login, publicar comunicado, pagar fatura) | L |
| 24 | Código morto: `lib/supabase/server.ts` (sem rotas server), `listSpaces()`/estado `spaces`, `metadata.json` (artefato do AI Studio), `hooks/use-mobile.ts` sem uso confirmado | `lib/supabase/server.ts` | remover ou ligar ao projeto | S |
| 25 | Dependência duplicada: `motion` **e** `framer-motion` instaladas (mesma lib em dois nomes) | `package.json` | manter só `motion` | S |
| 26 | `.env.local` com credenciais mortas: `SUPABASE_SECRET_KEY` (não usada em nenhum código) e `GEMINI_API_KEY` (código Gemini removido); `APP_URL`/`NEXT_PUBLIC_APP_URL` também não são lidos | `.env.local` | remover do arquivo e **girar a chave secreta** no painel do Supabase (ela apareceu em saída de sessão); usar `window.location.origin` ou ler a variável de fato | S |
| 27 | Docs desatualizados: README recomenda Vercel e cita Dockerfile inexistente; `docs/deploy-hostinger/GUIA-DEPLOY.md:22` diz que "não há `.git`" (há, com 1 commit); auditoria de 08/12 ainda lista problemas já corrigidos | `README.md:168-176` | alinhar README ao deploy real (Hostinger) e marcar a auditoria como histórica | S |
| 28 | Troca de e-mail no perfil não muda o e-mail de login (só a coluna `profiles.email`) | `vizin-supabase-context.tsx:408-417` | usar `supabase.auth.updateUser({email})` com confirmação | M |
| 29 | Exclusão definitiva em vez de cancelamento: `cancelVisitor`/`cancelReservation` fazem `DELETE` (`supabase-service.ts:301,438`), apagando histórico | idem | virar status `Cancelado` (e o `audit_log` do item 13 passa a ter uso) | M |
| 30 | Modais sem `role="dialog"`, sem `aria-modal`, sem fechar com `Esc` e sem aprisionamento de foco | `AppShell.tsx:320-407`, `AuthFlow.tsx:520-611` | usar padrão de diálogo acessível | M |
| 31 | Senha mínima de 4 caracteres no formulário (o Supabase exige 6) e campos pré-preenchidos com dados de demonstração (`mel@email.com`, `12345678`, CPF fake) | `AuthFlow.tsx:39-58,89` | senha mínima 8 + sem pré-preenchimento em produção | S |
| 32 | Sem confirmação antes de ações destrutivas em várias páginas (só `ComunicadosPage:91` usa `window.confirm`) | páginas | usar o mesmo padrão de diálogo em todas | S |
| 33 | Consultas sem paginação: `select('*')` + `ORDER BY` sem índice em `invoices`, `packages`, `visitors` (`created_at` sem índice) | `supabase-service.ts:201,552,657` | `LIMIT`/paginação + índices em `created_at DESC` | M |

---

## Plano sugerido

```mermaid
graph LR
  A[P0<br/>3 fluxos quebrados<br/>~M] --> B[P1<br/>Segurança do banco<br/>~M]
  B --> C[P2<br/>Erros visíveis + dados reais<br/>~M]
  C --> D[P3<br/>Testes, tipos, docs<br/>~L]
  style A fill:#fde2e2
  style B fill:#ffe9c7
  style C fill:#e3f0ff
  style D fill:#e6f6e6
```

| Fase | Escopo | Esforço |
|------|--------|---------|
| **1. Degrau** (hoje) | Itens 1, 2, 3, 4, 5, 6 — o app funciona de verdade | S+M |
| **2. Blindagem** | Itens 8, 9, 10, 11, 12 — antes de ter usuário real | M |
| **3. Confiança** | Itens 15, 16, 17, 19 — usuário entende o que aconteceu | M |
| **4. Produto** | Itens 18, 20, 21 — notificações e rotas reais | M+L |
| **5. Base** | Itens 22–33 — testes, tipos, docs, limpeza | L |

---

## Verificado / não verificado

**Verificado por leitura direta:** migrações 001–013, `config.toml`, `seed.sql`, `supabase-service.ts`, `vizin-supabase-context.tsx`, `AuthFlow.tsx`, `AppShell.tsx`, `app/*`, `package.json`, `next.config.ts`, `.env.local` (só nomes de variáveis), `.gitignore`, `README.md`, docs de auditoria e deploy.

**Não verificado:** estado real do banco hospedado (se as migrações rodaram na ordem escrita, se `occurrences.images` foi criada manualmente no Dashboard, se os redirects de Auth de produção estão allowlistados), execução do app (não há `node`/`npm` nesta máquina, então `typecheck`/`lint`/`build` não rodaram) e testes de acessibilidade com leitor de tela.

**Aviso:** `.env.local` contém uma chave secreta do Supabase que nenhum código usa. Ela não está no Git (`.gitignore` cobre), mas recomendo removê-la do arquivo e **rotacionar no painel do Supabase**.
