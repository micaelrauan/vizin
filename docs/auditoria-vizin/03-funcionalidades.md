# 03 — Funcionalidades da Aplicação

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda de status

Ao longo deste documento, cada funcionalidade é classificada em um dos seguintes status:

| Status | Significado |
|--------|-------------|
| **Implementado** | Funcionalidade ou regra presente e operante no código-fonte. |
| **Parcialmente implementado** | Existe código, mas há lacunas, simulações ou comportamento incompleto. |
| **Não identificado / ausente** | Não há evidência no código de que a funcionalidade ou regra exista. |
| **Código morto / não utilizado** | Arquivo ou função existe no repositório mas não é chamado em nenhum fluxo ativo. |

---

## 2. Visão geral

O Vizin oferece um conjunto de funcionalidades integradas para gestão condominial, com três perfis de usuário (Moradora, Portaria, Síndico) compartilhando a mesma aplicação. A seguir, cada funcionalidade é detalhada com seu status e observações.

---

## 3. Funcionalidades por categoria

### 3.1. Autenticação e Perfil

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Login** | Implementado | Fluxo completo via `supabase-auth.signIn()` em `AuthFlow.tsx`. O `selectedRole` é escolhido na UI mas **não é passado** na chamada de auth (ver problema em 08-seguranca.md). |
| **Cadastro (signup)** | Implementado | `signUp(email, password, options.data)` com metadata: `name`, `short_name`, `cpf`, `phone`, `condominium`, `block`, `apartment`. Trigger `handle_new_user` (migration 001) cria profile automaticamente com role `'Moradora'`. |
| **Recuperação de senha** | Parcialmente implementado | A função `resetPassword` existe no serviço, mas o fluxo UI em `AuthFlow.tsx` apenas **simula** o envio: define `forgotSent = true` e mostra toast. Não chama `resetPassword` do serviço. |
| **Log out** | Implementado | `signOut()` + limpeza do estado local do contexto. |
| **Alternância de role (switchRole)** | Implementado | Atualiza o profile no banco e no estado local. O role só pode ser alterado posteriormente via esta função. |
| **Perfil de usuário** | Implementado | Dados carregados do banco via contexto `VizinSupabaseContext`: `user`, `profileLoaded`, `notificationPrefs`, `privacyPrefs`. Função `updateUserProfile` disponível. |

### 3.2. Comunicação (Comunicados)

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar comunicados** | Implementado | `listNotices` no serviço Supabase. Página `ComunicadosPage.tsx` exibe comunicados. |
| **Publicar comunicado** (síndico) | Implementado | `publishNotice` no contexto/serviço. Requer autenticação de síndico. |
| **Marcar comunicado como lido** | Implementado | `markNoticeRead` no contexto. |
| **Excluir comunicado** | Implementado | `deleteNotice` no contexto/serviço. |

### 3.3. Visitantes

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar visitantes** | Implementado | `listVisitors` no serviço. |
| **Cadastrar visitante** | Implementado | `addVisitor` no contexto/serviço. Gera código de acesso. |
| **Validar código de visitante** | Implementado | `validateVisitorCode` no contexto/serviço. Verifica código na entrada. |
| **Marcar visitante como chegou** | Implementado | `markVisitorArrived` no contexto/serviço. |
| **Cancelar visitante** | Implementado | `cancelVisitor` no contexto/serviço. |

### 3.4. Reservas de Áreas Comuns

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar reservas** | Implementado | `listReservations` no serviço. |
| **Criar reserva** | Implementado | `createReservation` no contexto/serviço. Agendamento por data/turno. |
| **Cancelar reserva** | Implementado | `cancelReservation` no serviço. |

### 3.5. Ocorrências

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar ocorrências** | Implementado | `listOccurrences` no serviço. |
| **Criar ocorrência** | Implementado | `addOccurrence` no contexto/serviço. Morador reporta problema (barulho, manutenção, segurança). |
| **Atualizar ocorrência** | Implementado | `updateOccurrence` no contexto/serviço. Síndico atualiza status. |

### 3.6. Encomendas

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar encomendas** | Implementado | `listPackages` no serviço. |
| **Cadastrar encomenda** | Implementado | `addPackage` no contexto/serviço. Portaria registra entrega para um apartamento. |
| **Confirmar retirada** | Implementado | `confirmPackagePickup` no contexto/serviço. Morador confirma retirada com código. |

### 3.7. Financeiro

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Listar faturas/informes** | Implementado | `listInvoices` no serviço. Boletos/mensalidades com código de barras. |
| **Registrar pagamento** | Implementado | `payInvoice` no contexto/serviço. Altera status para `Pago` no banco. **Atenção:** não há integração com gateway de pagamento real (Stripe, PIX API). O "pagamento" apenas altera o status no banco. |

### 3.8. Perfil e Preferências

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Atualizar preferências de notificação** | Implementado | `setNotificationPrefs` no contexto/serviço. |
| **Atualizar preferências de privacidade** | Implementado | `setPrivacyPrefs` no contexto/serviço. |
| **Visualizar perfil** | Implementado | Página `PerfilPage.tsx` exibe dados do usuário. |

### 3.9. Dashboard / Home

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Dashboard inicial** | Implementado | `HomePage.tsx` exceibe visão geral: comunicados, visitantes, reservas, etc. Baseado no `user.role`. |

### 3.10. Sistema de Contexto (Arquitetural)

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **VizinSupabaseContext** | Implementado | Contexto principal, conectado ao Supabase real. Gerencia estado global, auth, e todas as entidades (notices, visitors, reservations, occurrences, packages, invoices). Usado ativamente em `app/page.tsx`. |
| **VizinContext (localStorage)** | Não identificado / ausente no fluxo principal | `lib/vizin-context.tsx` usa `localStorage` (`vizin_app_state_v1`) com dados mockados de `vizin-data.ts`. **Não é instanciado em nenhum ponto de entrada da aplicação** (`app/page.tsx` apenas envolve com `VizinSupabaseProvider`). Código morto / não utilizado no fluxo atual. |
| **vizin-data.ts (dados mockados)** | Código morto / não utilizado | Dados iniciais mockados (notices, visitors, reservations, occurrences, packages, invoices). Importado/usado apenas pelo `VizinContext`, não pelo contexto ativo. |

### 3.11. PWA e Offline

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Service Worker (cache offline)** | Implementado | `public/sw.js` faz cache de assets estáticos. Exibe aviso "Modo offline" quando não há conexão. |
| **Web App Manifest** | Implementado | `app/manifest.ts` com configuração de PWA (ícones, tema, orientação). |
| **Botão de instalação** | Implementado | `PWAInstallButton.tsx` aciona o prompt `beforeinstallprompt` do navegador. |
| **Modo offline limitado** | Implementado | Apenas cache de assets estáticos; dados dinâmicos exigem conexão. |

### 3.12. Ícones e UI

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Ícones customizados (lucide-react + SVG próprios)** | Implementado | 16 ícones React em `components/icons/src/` + factory `create-icon`. SVG fonte em `components/icons/svg/`. |
| **Tailwind CSS v4** | Implementado | `postcss.config.mjs` configuração para Tailwind CSS 4. Variáveis CSS `--vizin-*` em `app/globals.css`. |
| **Framer Motion** | Implementado | `motion` 15.0.1 (frontend) e 12.23.24 (animações). Usado em componentes diversos. |

### 3.13. Ferramentas e Dependências

| Funcionalidade | Status | Observações |
|----------------|--------|-------------|
| **Formulário com react-hook-form** | Não identificado / ausente | `@hookform/resolvers` está instalado (`package.json`), mas os formulários no código usam estado local (`useState`) + validação manual. Não há uso visível de react-hook-form nos componentes lidos. |
| **Google Gen AI (@google/genai)** | Código morto / não utilizado | Listado em `package.json` (`^2.4.0`) mas **não há uso confirmado** em nenhum arquivo-fonte analisado. Dependência instalada, sem imports no código. |
| **Firebase Tools (devDependency)** | Código morto / não utilizado | `firebase-tools` (^15.0.0) em devDependencies. Nenhuma referência a Firebase no código. |

---

## 4. Resumo dos status por funcionalidade

| Categoria | Implementado | Parcialmente implementado | Não identificado | Código morto |
|-----------|-------------|--------------------------|------------------|--------------|
| Autenticação | ✅ | ⚠️ Recuperação de senha (simulação) | — | — |
| Comunicação | ✅ | — | — | — |
| Visitantes | ✅ | — | — | — |
| Reservas | ✅ | — | — | — |
| Ocorrências | ✅ | — | — | — |
| Encomendas | ✅ | — | — | — |
| Financeiro | ✅ | — | — | — |
| Perfil/Preferências | ✅ | — | — | — |
| Dashboard | ✅ | — | — | — |
| Contexto React | ✅ (Supabase) | — | ❌ (VizinContext) | — |
| PWA | ✅ | — | — | — |
| Dependências | — | — | ⚠️ (react-hook-form) | ❌ (@google/genai, firebase-tools) |

---

## 5. Próximos passos para documentação

Os próximos documentos a serem gerados (em ordem recomendada):

1. **04-regras-de-negocio.md** — Regras de negócio e RLS policies do banco de dados.
2. **05-banco-de-dados.md** — Esquema completo do PostgreSQL, migrações, triggers, RLS.
3. **06-fluxos-do-sistema.md** — Fluxos completos usuário → banco → UI para cada módulo.
4. **07-frontend-ux.md** — Análise da interface do usuário, navegação, experiência por perfil.
5. **08-seguranca.md** — Avaliação de segurança, autenticação, RLS, pontos de atenção.
6. **09-problemas-e-pendencias.md** — Problemas identificados, código morto, dependências não utilizadas, brechas.
7. **10-glossario.md** — Glossário de termos usados na auditoria.
