# 06 — Fluxos do Sistema

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Etapa principal** | Passo crítico no fluxo. |
| **Sub-étapa** | Ação secundária dentro de uma etapa. |
| **Set where** | Onde no código a etapa ocorre (arquivo + função). |

---

## 2. Visão geral

Este documento descreve os fluxos completos de usuário através do sistema Vizin, do momento em que o usuário interage com a interface até a persistência no banco de dados Supabase/PostgreSQL e o retorno de resposta. Cada fluxo foi mapeado baseado no código-fonte analisado (contexto, serviços, componentes e migrações).

---

## 3. Fluxos principais

### 3.1. Fluxo de Autenticação e Login

```
ETAPA 1: Acesso não autenticado
│
├─ Usuário acessa a aplicação (GET /)
│   └─ Arquivo: app/page.tsx
│   └─ Componente VizinRoot verifica isAuthenticated do VizinSupabaseContext
│   ├─ Se NÃO autenticado → exibe LandingPage
│   └─ Se autenticado → renderiza AppShell com base no user.role
│
ETAPA 2: Fluxo de Login
│
├─ Usuário clica "Entrar" no LandingPage
│   └─ Arquivo: components/AuthFlow.tsx
│   └─ Usuário preenche e-mail/senha (login) ou completa cadastro (signup)
│
ETAPA 3: Login (auth.signIn)
│
├─ Função: signIn(email, password) do supabase-service.ts
│   └─ Cliente Supabase browser (createBrowserClient)
│   └─ Requisição HTTP POST para https://<projeto>.supabase.co/auth/v1/token
│   └─ Supabase valida credências e retorna JWT
│
ETAPA 4: Pós-login — Auto-criação de profile
│
├─ supabase.auth.onAuthStateChange dispara
│   └─ Events: SIGNED_IN / SIGN_UP
│   └─ Gatilhos no banco: handle_new_user (migration 001)
│   └─ Insere registro em profiles com role = 'Moradora' (padrão)
│   └─ condominium_id = (SELECT id FROM condominiums LIMIT 1)
│
ETAPA 5: Carregamento de dados (loadProfile, loadAllData, loadPrefs)
│
├─ Contexto vizin-supabase-context.tsx
│   └─ loadProfile(): busca profile do banco → seta user, profileLoaded no estado
│   └─ loadAllData(): busca notices, visitors, reservations, occurrences, packages, invoices
│   └─ loadPrefs(): busca notificationPrefs, privacyPrefs
│   └─ setIsAuthenticated(true), setAuthScreen('landing')
│
ETAPA 6: Renderização do AppShell
│
├─ Arquivo: components/AppShell.tsx
│   └─ Sidebar desktop com navegação por papel (Moradora/Portaria/Síndico)
│   └─ Bottom navigation mobile (5 abas)
│   └─ Roteamento interno via setActiveRoute → renderPage()
│   └─ Role switcher (alternar Moradora/Portaria/Síndico)
│   └─ Notifications drawer (avisos pendentes + comunicados)
│   └─ Global toast
│   └─ PWA install button
│
--- FIM DO FLUXO DE AUTENTICAÇÃO ---
```

### 3.2. Fluxo de Cadastrar Visitante

```
ETAPA 1: Portaria acessa VisitantesPage
│   └─ Arquivo: components/pages/VisitantesPage.tsx
│   └─ Componente usa useVizinSupabase() para carregar estado
│
ETAPA 2: Portaria preenche dados do visitante
│   └─ Formulário com nome, CPF, telefone, propósito, data/hora de saída esperada
│   └─ Chamada: addVisitor() do contexto
│
ETAPA 3: addVisitor no contexto/serviço
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função addVisitor)
│   └─ Ou lib/services/supabase-service.ts (função addVisitor)
│   └─ SQL INSERT INTO visitors (profile_id, name, cpf, phone, purpose, expires_at, code)
│   └─ Geração de código de acesso (único, exibido na UI)
│   └─ Retorno: visitor_id + código exibido
│
ETAPA 4: Código exibido para o visitante
│   └─ UI mostra o código gerado (qr code ou texto)
│   └─ Portaria comunica o código ao visitante (via SMS, WhatsApp, ou impresso)
│
--- FIM DO FLUXO DEVisitante ---
```

### 3.3. Fluxo de Check-in de Visitante

```
ETAPA 1: Portaria valida código na entrada
│   └─ Acesso ao sistema → campo "Validar código de visitante"
│
ETAPA 2: Chamada validateVisitorCode
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função validateVisitorCode)
│   └─ SQL SELECT visitors WHERE code = $1 AND expires_at > NOW()
│   └─ Verificação: código existe, não expirou, está associado ao condomínio
│
ETAPA 3: Chamada markVisitorArrived
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função markVisitorArrived)
│   └─ SQL UPDATE visitors SET arrived = true, arrived_at = NOW() WHERE code = $1
│   └─ Retorno: sucesso / falha (código inválido/já check-in)
│
ETAPA 4: UI atualiza exibição
│   └─ Visitante marcado como "chegou" na lista
│   └─ Status visualizado no AppShell/notifications drawer
│
--- FIM DO FLUXO DE CHECK-IN ---
```

### 3.4. Fluxo de Criar Reserva

```
ETAPA 1: Usuário acessa ReservasPage
│   └─ Arquivo: components/pages/ReservasPage.tsx
│   └─ useVizinSupabase() carrega reservas existentes + lista de espaços
│
ETAPA 2: Usuário preenche data, turno e espaço
│   └─ Formulário com: space_id (salao/churrasqueira/quadra/gourmet), date, shift (manhã/tarde/noite)
│
ETAPA 3: Chamada createReservation
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função createReservation)
│   └─ Ou lib/services/supabase-service.ts (função createReservation)
│   └─ SQL INSERT INTO reservations (profile_id, space_id, date, shift, status)
│   └─ Validação de sobreposição (no serviço ou constraint no banco)
│
ETAPA 4: Reserva criada e exibida
│   └─ UI adiciona reserva à lista
│   └─ Confirmação via toast
│
--- FIM DO FLUXO DE RESERVA ---
```

### 3.5. Fluxo de Reportar Ocorrência

```
ETAPA 1: Moradora acessa OcorrenciasPage
│   └─ Arquivo: components/pages/OcorrenciasPage.tsx
│   └─ Lista de ocorrências existentes + formulário "Reportar nova ocorrência"
│
ETAPA 2: Usuário preenche tipo e descrição
│   └─ Seleção de tipo: barulho | manutenção | segurança
│   └─ Descrição livre do problema
│
ETAPA 3: Chamada addOccurrence
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função addOccurrence)
│   └─ Ou lib/services/supabase-service.ts (função addOccurrence)
│   └─ SQL INSERT INTO occurrences (profile_id, type, description, status)
│   └─ Status inicial: 'ABERTA'
│
ETAPA 4: Ocorrência criada e notificação enviada
│   └─ UI exibe ocorrência na lista
│   └─ Síndico é notificado (drawer + toast)
│   └─ Status pode ser alterado para EM_ANDAMENTO ou FECHADA via updateOccurrence
│
--- FIM DO FLUXO DE OCORRÊNCIA ---
```

### 3.6. Fluxo de Encomenda (Pacote)

```
ETAPA 1: Portaria acessa EncomendasPage
│   └─ Arquivo: components/pages/EncomendasPage.tsx
│   └─ Lista de pacotes existentes + formulário "Registrar nova encomenda"
│
ETAPA 2: Portaria preenche dados do pacote
│   └─ Formulário com: nome do destinatário, apartamento, descrição do pacote, código de retirada
│
ETAPA 3: Chamada addPackage
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função addPackage)
│   └─ Ou lib/services/supabase-service.ts (função addPackage)
│   └─ SQL INSERT INTO packages (profile_id, recipient_name, apartment, description, code, picked_up)
│   └─ Geração de código de retirada único
│
ETAPA 4: Pacote registrado e código exibido
│   └─ UI mostra o código de retirada
│   └─ Moradora será notificada (via app) sobre o pacote recebido
│
ETAPA 5: Moradora confirma retirada
│   └─ Acessa EncomendasPage → "Confirmar retirada" ao lado do pacote
│   └─ Chamada confirmPackagePickup
│   └─ SQL UPDATE packages SET picked_up = true, picked_up_at = NOW() WHERE code = $1
│   └─ Toast de confirmação
│
--- FIM DO FLUXO DE ENCOMENDA ---
```

### 3.7. Fluxo de Pagar Fatura

```
ETAPA 1: Usuário acessa FinanceiroPage
│   └─ Arquivo: components/pages/FinanceiroPage.tsx
│   └─ Lista de faturas/informes com status (Pendente/Pago) e código de barras
│
ETAPA 2: Usuário seleciona fatura e confirma pagamento
│   └─ Botão "Pagar" ao lado da fatura
│
ETAPA 3: Chamada payInvoice
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função payInvoice)
│   └─ Ou lib/services/supabase-service.ts (função payInvoice)
│   └─ SQL UPDATE invoices SET status = 'Pago', paid_at = NOW() WHERE id = $1
│   └─ **Atenção:** Apenas altera status no banco. Não há chamada para gateway externo (Stripe/PIX).
│
ETAPA 4: UI atualiza listagem
│   └─ Fatura muda de "Pendente" para "Pago"
│   └─ Toast de confirmação: "Pagamento registrado"
│
--- FIM DO FLUXO DE PAGAMENTO ---
```

### 3.8. Fluxo de Perfil do Usuário

```
ETAPA 1: Usuário acessa PerfilPage
│   └─ Arquivo: components/pages/PerfilPage.tsx
│   └─ Dados carregados via useVizinSupabase(): user, profile, notificationPrefs, privacyPrefs
│
ETAPA 2: Usuário edita dados (nome, telefone, preferências)
│   └─ Formulário com campos editáveis
│
ETAPA 3: Chamada updateUserProfile
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função updateUserProfile)
│   └─ Ou lib/services/supabase-service.ts (função updateUserProfile)
│   └─ SQL UPDATE profiles SET name = $1, phone = $2, ... WHERE id = $3
│
ETAPA 4: Chamada setNotificationPrefs / setPrivacyPrefs
│   └─ Atualização das preferências de notificação e privacidade
│   └─ SQL UPDATE profiles SET notification_prefs = $1, privacy_prefs = $2 WHERE id = $3
│
ETAPA 5: UI reflete alterações
│   └─ Perfil atualizado na tela
│   └─ Novas preferências passam a ser aplicadas (ex: toggle de avisos)
│
--- FIM DO FLUXO DE PERFIL ---
```

### 3.9. Fluxo de Publicar Comunicado

```
ETAPA 1: Síndico acessa ComunicadosPage ou usa campo de publicação
│   └─ Arquivo: components/pages/ComunicadosPage.tsx
│
ETAPA 2: Síndico preenche título e conteúdo do comunicado
│   └─ Formulário com: título, conteúdo/texto, visibilidade (opcional)
│
ETAPA 3: Chamada publishNotice
│   └─ Arquivo: lib/vizin-supabase-context.tsx (função publishNotice)
│   └─ Ou lib/services/supabase-service.ts (função publishNotice)
│   └─ SQL INSERT INTO notices (author_id, title, content, created_at)
│   └─ author_id vem do profile do síndico (user.id no contexto)
│
ETAPA 4: Comunicado publicado e exibido
│   └─ UI adiciona comunicado no topo da lista
│   └─ Todos os usuários veem o comunicado ao acessar a página
│   └─ Contador de avisos não lidos incrementa no AppShell
│
--- FIM DO FLUXO DE COMUNICADO ---
```

---

## 4. Resumo cruzado: ETAPA → ARQUIVO → FUNÇÃO

| Etapa do fluxo | Arquivo principal | Função/método |
|----------------|-------------------|----------------|
| Login / signUp | components/AuthFlow.tsx | signIn(), signUp() do supabase-service |
| Pós-login (load data) | lib/vizin-supabase-context.tsx | loadProfile(), loadAllData(), loadPrefs(), refetch |
| Cadastro visitante | lib/vizin-supabase-context.tsx | addVisitor(), validateVisitorCode(), markVisitorArrived(), cancelVisitor |
| Criar reserva | lib/vizin-supabase-context.tsx | createReservation(), cancelReservation |
| Reportar ocorrência | lib/vizin-supabase-context.tsx | addOccurrence(), updateOccurrence |
| Registrar encomenda | lib/vizin-supabase-context.tsx | addPackage(), confirmPackagePickup |
| Pagar fatura | lib/vizin-supabase-context.tsx | payInvoice() |
| Atualizar perfil | lib/vizin-supabase-context.tsx | updateUserProfile(), setNotificationPrefs(), setPrivacyPrefs() |
| Publicar comunicado | lib/vizin-supabase-context.tsx | publishNotice(), deleteNotice, markNoticeRead |

---

## 5. Observações sobre fluxos

1. **Pontos de entrada únicos**: Todas as operações passam pela camada `lib/vizin-supabase-context.tsx`, que é o ponto central de estado e chamadas ao Supabase. O `lib/services/supabase-service.ts` contém a mesma assinatura de funções, mas o contexto é quem as invoca nas páginas.

2. **Falhas e validações**: As validações de negócio (ex: capacidade de sala, sobreposição de reservas, códigos expirados) são feitas tanto no frontend (UI disables fields) quanto no nível RLS do banco. Algumas validações podem ser bypassadas se o usuário chamar as funções diretamente pelo console.

3. **Dados mockados vs reais**: O `VizinContext` (localStorage) nunca é instanciado no fluxo principal. Todos os fluxos usam o `VizinSupabaseContext` e dados reais do Supabase.

4. **Role e autorização**: O `selectedRole` é escolhido na UI de cadastro/login, mas **não é passado** na chamada `signIn` do Supabase. O role vem do trigger `handle_new_user` (sempre 'Moradora') ou é alterado posteriormente via `switchRole()`. Isso significa que a autorização real depende das RLS policies do banco, não do role enviada no auth token.

---

## 6. Próximos passos para documentação

Os próximos documentos a serem gerados:

1. **07-frontend-ux.md** — Análise da interface do usuário, navegação, experiência por perfil (Home, Perfil, cada módulo).
2. **08-seguranca.md** — Avaliação de segurança, autenticação, RLS, pontos de atenção (incluindo o problema do role não passado no signIn).
3. **09-problemas-e-pendencias.md** — Problemas identificados, código morto, dependências não utilizadas, brechas.
4. **10-glossario.md** — Glossário de termos usados na auditoria.
