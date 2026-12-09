# 09 — Problemas e Pendências

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Crítico** | Problema que afeta a funcionalidade, segurança ou integridade do sistema; requer correção imediata. |
| **Alto** | Problema que afeta a experiência do usuário, consistência de dados ou manutenção do código; deve ser resolvido. |
| **Média** | Problema estético, de limpeza ou de código que pode ser resolvido em próximo ciclo de manutenção. |
| **Baixa** | Problema de documentação ou de configuração que não afeta o funcionamento ativo. |
| **Resolvido** | Problema já identificado e com correção planejada ou implementada. |

---

## 2. Visão geral

Este documento cataloga todos os problemas, lacunas e itens de manutenção identificados durante a auditoria do código-fonte do Vizin. Cada item foi classificado por severidade e inclui recomendações de correção.

---

## 3. Problemas Críticos

### 3.1. Role não passado no signIn (Critical)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Autenticação | `lib/services/supabase-service.ts`, `components/AuthFlow.tsx` | O `selectedRole` é escolhido na UI de cadastro/login, mas **não é incluído** na chamada `signIn` do Supabase. O role vem do trigger `handle_new_user` (sempre `'Moradora'`) ou é alterado via `switchRole()` posteriormente. Isso causa: | **Crítico** |
| | | • Desync entre o role exibido na UI e o role real no banco | |
| | | • RLS policies do banco funcionam baseado no profile criado pelo trigger, não no role que o usuário acha que tem | |
| | | • Usuários podem acessar (ou ser bloqueados de) funcionalidades baseadas na role que escolheram, não no que o banco tem | |

**Arquivos envolvidos:**
- `lib/services/supabase-service.ts` — função `signIn`
- `components/AuthFlow.tsx` — UI de login/cadastro, seleção de role
- `lib/vizin-supabase-context.tsx` — contexto que recebe o role

**Recomendação:**
1. **Opção A (preferível):** Passar o `selectedRole` na metadata do `signIn` do Supabase, para que o trigger `handle_new_user` ou o profile criado tenha o role correto.
2. **Opção B:** Remover a seleção de role do fluxo de login e sempre usar `switchRole()` depois para definir o role desejado.
3. **Opção C:** Se o role inicial deve sempre ser 'Moradora', remover o seletor de role do cadastro/login para evitar confusão.

---

### 3.2. Pagamento de fatura sem validação externa (Critical)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Financeiro | `lib/vizin-supabase-context.tsx` (função `payInvoice`), `components/FinanceiroPage.tsx` | A função `payInvoice` **apenas altera o status para `Pago` no banco de dados**. Não há integração com gateway de pagamento real (Stripe, PIX API, etc.). **Qualquer usuário logado** pode tecnicamente chamar a função e alterar o status de qualquer fatura para `Pago` sem que o pagamento real tenha ocorrido. | **Crítico** |

**Arquivos envolvidos:**
- `lib/vizin-supabase-service.ts` / `lib/vizin-supabase-context.tsx` — função `payInvoice`
- `components/FinanceiroPage.tsx` — UI com botão "Pagar"

**Recomendação:**
1. **Se não houver integração real com gateway:** Renomear a ação de "Pagar" para "Registrar pagamento" ou "Marcar como pago", com aviso de que o status no banco foi alterado manualmente.
2. **Se houver intención de integrar:** Implementar integração com Stripe/PIX, adicionar verificação de webhook/confirmação antes de alterar o status.
3. **Adicionar confirmação:** Exibir modal de confirmação antes de alterar o status, informando que o status no banco será alterado e que não há comprovação de pagamento real.

---

## 4. Problemas Altos

### 4.1. VizinContext / Provider não instanciado (Alto)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Arquitetura | `lib/vizin-context.tsx`, `lib/vizin-data.ts`, `app/page.tsx` | O `VizinContext` / `VizinProvider` usa `localStorage` (`vizin_app_state_v1`) para persistência com dados mockados de `vizin-data.ts`. **Não é instanciado em nenhum ponto de entrada da aplicação** — `app/page.tsx` apenas envolve com `VizinSupabaseProvider`. O contexto está no repositório como "código morto", mas ainda é importado/referenciado em alguns lugares. | **Alto** |

**Arquivos envolvidos:**
- `lib/vizin-context.tsx` — contexto com localStorage
- `lib/vizin-data.ts` — dados mockados (notices, visitors, etc.)
- `app/page.tsx` — raiz, só usa VizinSupabaseProvider

**Recomendação:**
1. Se o `VizinContext` não tem planos de reativação: **remover** os arquivos `lib/vizin-context.tsx` e `lib/vizin-data.ts`, e verificar se há alguma importação cruzada que quebre.
2. Se houver planos de reativar: **documentar claramente** o propósito, os dados que armazena e como ativar no fluxo da aplicação.
3. Em qualquer caso: **atualizar o README** para refletir o status atual.

---

### 4.2. Dependências não utilizadas (Alto)

| Dependência | Arquivo | Descrição | Severidade |
|-------------|---------|-----------|------------|
| `@google/genai` (^2.4.0) | `package.json` | Listado em `package.json` mas **não há uso confirmado** em nenhum arquivo-fonte analisado. Pode ser dependência residual ou planejada, mas está "morta" no código atual. | **Alto** |
| `firebase-tools` (^15.0.0) | `package.json` (devDependencies) | Em `devDependencies`. **Não há referência a Firebase** no código. Pode ser removido sem afetar funcionalidades. | **Alto** |
| `@hookform/resolvers` (5.2.1) | `package.json` | Instalado como dependência, mas **os formulários usam estado local (`useState`) + validação manual**, não react-hook-form visível. | **Alto** |

**Recomendação:**
1. Remover `@google/genai` do `package.json` (após confirmar que não será usado no futuro próximo).
2. Remover `firebase-tools` do `devDependencies`.
3. Decisão sobre `@hookform/resolvers`: ou implementar react-hook-form em todos os formulários, ou remover a dependência e manter a validação manual.

---

### 4.3. Recuperação de senha simulada (Alto)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Autenticação | `components/AuthFlow.tsx`, `lib/services/supabase-service.ts` | O fluxo "Esqueci minha senha" em `AuthFlow.tsx` **apenas simula** o envio: define `forgotSent = true` e mostra toast. **Não chama** `resetPassword` do serviço. Usuário pode achar que recebeu e-mail de recuperação quando não recebeu. | **Alto** |

**Arquivos envolvidos:**
- `components/AuthFlow.tsx` — fluxo de recovery simulado
- `lib/services/supabase-service.ts` — função `resetPassword` (existe, mas não é chamada)

**Recomendação:**
1. Fazer o fluxo UI chamar `resetPassword` do serviço supabase (com o redireto adequado para a página de reset de senha).
2. Ou, se não houver como enviar e-mails no ambiente atual, remover o fluxo "Esqueci minha senha" e substituir por um aviso de que o suporte deve ser contactado.

---

### 4.4. Desync entre role UI e RLS do banco (Alto)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Segurança | Vários (contexto, service, RLS) | Como o `selectedRole` não é passado no `signIn`, o `user.role` no contexto pode vir do trigger `handle_new_user` (sempre `'Moradora'`) ou ser alterado via `switchRole()`. As **RLS policies do banco** funcionam baseado no `profile` table, não no role passado no auth token. Isso cria uma possível brecha onde a UI deixa o usuário acreditar que tem certos privilégios que o banco não concede (ou vice-versa). | **Alto** |

**Recomendação:**
Ver a recomendações da seção 3.1 (Role não passado no signIn). O problema é o mesmo — a correção nesse ponto resolve também esse risco.

---

## 5. Problemas Médios

### 5.1. Formulários com validação manual em vez de react-hook-form (Média)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Formulários | `components/*.tsx`, `lib/services/supabase-service.ts` | `@hookform/resolvers` está instalado em `package.json`, mas **nenhum formulário no código usa react-hook-form visível**. Todos os formulários utilizam `useState` + validação manual. Isso torna a manutenção de validações mais verbosa e consistente. | **Média** |

**Recomendação:**
1. Decidir entre manter a abordagem `useState` + manual ou migrar para react-hook-form + resolvers.
2. Se migrar: refatorar os formulários para usar `useForm`, `handleSubmit`, e `form.reset()`.
3. Se manter: remover `@hookform/resolvers` do `package.json` para evitar confusão.

---

### 5.2. política de senha não enforcada no frontend (Média)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Cadastro | `components/AuthFlow.tsx`, `lib/services/supabase-service.ts` | Não foi encontrada política de força de senha no frontend. O Supabase Auth possui políticas próprias, mas o sistema não impõe requisitos adicionais (ex: mínimo de caracteres, maiúsculas, números) antes de chamar `signUp`. | **Média** |

**Recomendação:**
1. Se houver necessidade de política forte de senha: implementar validação no frontend antes de chamar `signUp`, ou usar as validações nativas do Supabase Auth configuradas no painel.
2. Se não for crítica: documentar que a complexidade de senha depende das configurações do Supabase.

---

### 5.3. Modo escuro / dark mode não configurado (Média)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Estilização | `app/globals.css`, `tailwind.config` (ou mjs) | Não há evidência de `dark mode` configurado explicitamente no Tailwind CSS 4 ou variáveis CSS `--vizin-*` para modo escuro. A aplicação roda apenas em modo claro. | **Média** |

**Recomendação:**
1. Se desejar suporte a modo escuro: adicionar configuração `darkMode: 'class'` ou `media` no `tailwind.config.mjs` e criar variantes de cores escuras.
2. Se não for prioritário: deixar como está (modo claro apenas).

---

### 5.4. Validação de formulário inconsistente (Média)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Vários módulos | `components/pages/*.tsx` | Alguns formulários têm validação que impede o submit (ex: CPF formatado, telefone, datas), outros permitem submit com campos vazios ou inválidos. A experiência varia por página e não há um padrão único de validação. | **Média** |

**Recomendação:**
1. Definir um padrão de validação de formulário para toda a aplicação (ex: todos os forms obrigatórios terem validação de campos obrigatórios, padrões de CPF/telefone/CEP).
2. Aplicar consistência em todas as páginas de módulo.

---

## 6. Problemas Baixos

### 6.1. Clipboard API não utilizada universalmente (Baixa)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| UX | Várias páginas (Visitantes, Encomendas) | O `navigator.clipboard.writeText()` para copiar códigos de acesso/retirada está implementado em **algumas** páginas, mas **não é universal**. Em páginas onde não está disponível, o usuário precisa destacar o código e copiar manualmente. | **Baixa** |

**Recomendação:**
1. Adicionar `navigator.clipboard.writeText()` em todas as páginas que exibem códigos (visitantes, encomendas, códigos de acesso).
2. Adicionar fallback para navegadores mais antigos (usar `document.execCommand('copy')`).

---

### 6.2. Ícones SVGs sem labels de acessibilidade (Baixa)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| UI | `components/icons/src/`, `components/icons/svg/` | Os 16 ícones customizados são usados em todo o app. Alguns podem estar faltando `aria-label` ou `title` SVG, o que afeta usuários de leitores de tela. | **Baixa** |

**Recomendação:**
1. Adicionar `aria-label` ou `title` nos componentes SVG ou nos wrappers React que os utilizam.
2. Verificar cada ícone e garantir que o significado seja claro (ex: `aria-label="Fechar"`, `aria-label="Menu"`).

---

### 6.3. Outdated dependency warnings (Baixa)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Configuração | `next.config.ts`, `tsconfig.json` | `next.config.ts` define `output: 'standalone'`, `transpilePackages: ['motion']`, `eslint.ignoreDuringBuilds: true`, `typescript.ignoreBuildErrors: false`. O TypeScript blocking build errors pode causar falhas de build se houver erros não tratados. | **Baixa** |

**Recomendação:**
1. Corrigir erros de TypeScript em vez de ignorá-los (`ignoreBuildErrors: false` é o correto para produção).
2. Manter `eslint.ignoreDuringBuilds: true` se o objetivo não é bloquear build por lint, ou remover se o lint deve ser executado no build.

---

### 6.4. .env.example inconsistente (Baixa)

| Área | Arquivo | Descrição | Severidade |
|------|---------|-----------|------------|
| Ambiente | `.env.example` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` é referenciado no código (`client.ts`, `server.ts`) mas **não está no `.env.example`**. `SUPABASE_SERVICE_ROLE_KEY` está no `.env.example` mas **não é usado** em nenhum arquivo-fonte lido. | **Baixa** |

**Recomendação:**
1. Adicionar `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ao `.env.example` (ou removê-lo do código se não for necessário).
2. Remover `SUPABASE_SERVICE_ROLE_KEY` do `.env.example` se de fato não for usada, ou adicionar um comentário explicando seu uso (mesmo que seja apenas para desenvolvimento/local).

---

## 7. Pendências Futuras (Não bloqueantes)

### 7.1. Integração com Storage buckets (Future)

| Área | Arquivo | Descrição | Status |
|------|---------|-----------|--------|
| Storage | `supabase/migrations/010_storage_buckets.sql`, `public/assets/` | O arquivo `010_storage_buckets.sql` define buckets para `attachments` no Supabase Storage. **Não há evidência** de uso no código frontend (nenhum `storage.from()` chamando esses buckets nas páginas lidas). Documentado como "apenas planejado". | **Future** |

**Recomendação:**
1. Se houver necessidade de upload de arquivos (fotos de ocorrências, anexos de encomendas): implementar a configuração de buckets e o código frontend para uso.
2. Se não houver necessidade: remover a migration 010 ou deixá-la como referência, mas avisar que não está em uso.

---

### 7.2. Relatório de pagamentos por e-mail (Future)

| Área | Arquivo | Descrição | Status |
|------|---------|-----------|--------|
| Financeiro | `components/FinanceiroPage.tsx` | Não há envio de e-mail de comprovante de pagamento (SMTP não configurado no código, apenas mencionado em `config.toml` como opção local de desenvolvimento). | **Future** |

**Recomendação:**
1. Se necessário: configurar serviço de e-mail (SendGrid, Mailgun, SES) ou usar a configuração local em `config.toml`.
2. Se não for prioritário: deixar documentado que o "pagamento" apenas altera o status no banco, e o comprovante pode ser gerado manualmente ou via integração futura.

---

### 7.3. Testes automatizados (Future)

| Área | Arquivo | Descrição | Status |
|------|---------|-----------|--------|
| Qualidade | `jest.config`, `playwright-test config` | Não foram encontrados arquivos de configuração de testes automatizados (Jest, Playwright) no repositório analisado. A ausência de testes aumenta o risco de regressões em mudanças futuras. | **Future** |

**Recomendação:**
1. Implementar um conjunto de testes unitários (Jest/pytest) para funções críticas (login, RLS checks, CRUD operations).
2. Implementar testes E2E (Playwright/Cypress) para fluxos principais (login, criar reserva, pagar fatura, etc.).

---

## 8. Matriz de Severidade → Ações Recomendadas

| Severidade | Ações Imediatas | Ações a Curto Prazo | Ações a Longo Prazo |
|------------|-----------------|----------------------|----------------------|
| **Crítico** | Corrigir role no signIn, corrigir payInvoice | — | — |
| **Alto** | Remover VizinContext morto, remover deps não usadas, corrigir recovery de senha | Implementar autenticação consistente, limpar package.json | — |
| **Média** | Definir padrão de validação de formulário, adicionar dark mode se desejado | Refatorar formulários, padronizar validações | — |
| **Baixa** | Adicionar clipboard universal, aria-labels, limpar configs | Pequenas melhorias de UX, acessibilidade | — |
| **Future** | Implementar Storage buckets, e-mail de comprovante, testes automatizados | Planejamento de features, QA | — |

---

## 9. Próximos passos para documentação

O último documento a ser gerado:

1. **10-glossario.md** — Glossário de termos usados na auditoria (termos como RLS, BaaS, SPAR, PWA, etc.).
