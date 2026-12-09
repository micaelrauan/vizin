# 07 — Frontend e UX

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Legenda

| Status | Significado |
|--------|-------------|
| **Implementado** | UI/UX presente e funcional no código-fonte. |
| **Parcialmente implementado** | Interface existe, mas com limitações, pendências ou estado incompleto. |
| **Não identificado** | Não há evidência no código de que o elemento/fluxo existe. |

---

## 2. Visão geral

Este documento analisa a interface do usuário (UI) e a experiência do usuário (UX) do Vizin, baseada na análise dos componentes React, páginas, layout e padrões de interação encontrados no código-fonte. A aplicação utiliza **Next.js 15 + React 19 + Tailwind CSS 4**, com um layout dividido por papéis de usuário (Moradora, Portaria, Síndico) e navegação dual (desktop sidebar + mobile bottom tabs).

---

## 3. Layout e Navegação

### 3.1. AppShell (Layout Principal)

| Componente | Status | Observações |
|------------|--------|-------------|
| **Sidebar desktop** | Implementado | Navegação por papel (Moradora/Portaria/Síndico). Itens variam conforme `user.role` no contexto. Exibe atalhos para: Início, Comunicados, Visitantes, Reservas, Ocorrências, Encomendas, Financeiro, Perfil (roles diferentes têm acessos diferentes). |
| **Bottom navigation mobile** | Implementado | 5 abas fixas (independentemente do role): Início, Comunicados, Visitantes, Reservas, Perfil. A aba "Ocorrências" e "Encomendas" não estão entre as 5 fixas — podem estar no menu expandido ou acessíveis via sidebar no mobile. |
| **Role switcher** | Implementado | Botão/seleção para alternar entre Moradora/Portaria/Síndico. Atualiza o `user.role` no contexto e no banco (via `switchRole()`). |
| **Notifications drawer** | Implementado | Painel lateral/central que exibe avisos pendentes + comunicados. Contador de "não lidos" é atualizado em tempo real via `supabase.auth.onAuthStateChange`. |
| **Global toast** | Implementado | Sistema de mensagens de feedback (sucesso, erro, info) usado em todo o fluxo (login, cadastro, ações bem-sucedidas). |
| **PWA install button** | Implementado | Botão "Instalar app VIZIN" que aciona o prompt `beforeinstallprompt` do navegador. Em iOS, exibe guia de "Adicionar à tela de início". |

### 3.2. Roteamento Interno

- O roteamento interno é gerenciado por `setActiveRoute` → `renderPage()` no contexto.
- As páginas são componentes em `components/pages/*.tsx`.
- O `AppShell` mantém o layout (sidebar/bottom tabs) sempre visível; apenas o conteúdo central muda conforme a rota.
- Rotes associadas (do 02-arquitetura.md):

| Rota | Página | Perfis acessíveis |
|------|--------|-------------------|
| `inicio` | HomePage.tsx | Todos |
| `comunicados` | ComunicadosPage.tsx | Todos (leitura); só síndico pode publicar |
| `visitantes` | VisitantesPage.tsx | Todos; portaria tem mais funcionalidades |
| `reservas` | ReservasPage.tsx | Todos (criar/visualizar) |
| `ocorrencias` | OcorrenciasPage.tsx | Todos (criar); síndico atualiza status |
| `encomendas` | EncomendasPage.tsx | Todos (listar/registrar); moradora confirma retirada |
| `financeiro` | FinanceiroPage.tsx | Todos (listar); pode pagar (altera status) |
| `perfil` | PerfilPage.tsx | Todos (editar próprio perfil) |
| `portaria-inicio` | PortariaPage.tsx | Apenas Portaria/Síndico |
| `sindico-inicio` | SindicoPage.tsx | Apenas Síndico |

---

## 4. Páginas por Perfil

### 4.1. Perfil Moradora

| Página | Arquivo | Funcionalidades visíveis | Observações |
|--------|---------|-------------------------|-------------|
| **Home/Dashboard** | HomePage.tsx | Visão geral: comunicados, visitantes, reservas, ocorrências, encomendas. Ícones e estatísticas rápidas. | Conteúdo variado baseado no `user.role`. |
| **Comunicados** | ComunicadosPage.tsx | Listar comunicados + marcar como lido. **Não** tem botão de publicar (restrito a síndico). | UI grayed out ou ocultado para role moradora. |
| **Visitantes** | VisitantesPage.tsx | Listar visitantes + códigos de acesso. **Possui** formulário "Cadastrar visitante" (portaria moradora também pode, mas funcionalidade costuma ser da portaria). | Geração de código de acesso displayado na tela. |
| **Reservas** | ReservasPage.tsx | Listar próprias reservas + criar nova reserva. | Interface de seleção de data/turno + lista de espaços (`salao`, `churrasqueira`, `quadra`, `gourmet`). |
| **Ocorrências** | OcorrenciasPage.tsx | Listar próprias ocorrências + criar nova ocorrência. | Tipos: barulho, manutenção, segurança. Status visível (ABERTA/EM_ANDAMENTO/FECHADA). |
| **Encomendas** | EncomendasPage.tsx | Listar próprios pacotes + confirmar retirada. | Código de retirada exibido. Botão "Confirmar retirada" ao lado do pacote não retirado. |
| **Financeiro** | FinanceiroPage.tsx | Listar faturas/informes + código de barras. | Botão "Pagar" disponível (altera status para `Pago` no banco, sem gateway externo). |
| **Perfil** | PerfilPage.tsx | Editar próprios dados (nome, telefone, preferências). | Dados carregados do profile do banco. |
| **Portaria** (view) | PortariaPage.tsx | View simplificada focada em tarefas de portaria. | Acessível se o user.role for Portaria ou Síndico. |

### 4.2. Perfil Portaria

| Página | Arquivo | Funcionalidades visíveis | Observações |
|--------|---------|-------------------------|-------------|
| **Portaria Início** | PortariaPage.tsx | Dashboard específico: visitantes hoje, encomendas pendentes, reservas do dia. | Atalhos rápidos para as funções mais usadas da portaria. |
| **Comunicados** | ComunicadosPage.tsx | **Possui** botão de publicar comunicado (restrito a síndico/portaria). | Síndico e portaria podem publicar; moradora só lê. |
| **Visitantes** | VisitantesPage.tsx | **Possui** formulário completo de cadastrar visitante + check-in/check-out. | Fluxo completo: addVisitor → validar código → marcar arrived → cancelar. |
| **Encomendas** | EncomendasPage.tsx | **Possui** formulário de registrar nova encomenda + lista completa. | Diferente da moradora, a portaria pode registrar pacotes para qualquer apartamento. |
| **Ocorrências** | OcorrenciasPage.tsx | **Possui** visão de todas as ocorrências do condomínio + ability to update status. | Síndico e portaria podem mudar status (ABERTA → EM_ANDAMENTO → FECHADA). |
| **Financeiro** | FinanceiroPage.tsx | **Possui** visão completa de todas as faturas do condomínio. | Pode pagar qualquer fatura (altera status para Pago). |
| **Reservas** | ReservasPage.tsx | **Possui** visão de todas as reservas (não só as suas). | Pode criar e cancelar reservas. |
| **Perfil** | PerfilPage.tsx | Igual ao perfil moradora: editar próprios dados. | Acesso baseado no role. |

### 4.3. Perfil Síndico

| Página | Arquivo | Funcionalidades visíveis | Observações |
|--------|---------|-------------------------|-------------|
| **Sindico Início** | SindicoPage.tsx | Dashboard executivo: indicadores operacionais, faturamento, ocorrências pendentes, reservas ativas. | Visão de "painel de controle" do condomínio. |
| **Comunicados** | ComunicadosPage.tsx | **Possui** botão de publicar + lista + excluir comunicados. | Síndico é o único que pode excluir comunicados. |
| **Visitantes** | VisitantesPage.tsx | Visão completa de todos os visitantes + histórico. | Controle total: add, validate, mark arrived, cancel. |
| **Ocorrências** | OcorrenciasPage.tsx | **Possui** atualização de status de qualquer ocorrência + relatórios. | Full control over occurrence lifecycle. |
| **Encomendas** | EncomendasPage.tsx | Visão completa de todas as encomendas + pagamentos/faturas integrados. | Pode adicionar pacotes e confirmar retiradas. |
| **Financeiro** | FinanceiroPage.tsx | **Possui** visão total do faturamento: todas as faturas, filtros por status, relatórios. | Inclui funcionalidade `payInvoice` para qualquer fatura. |
| **Reservas** | ReservasPage.tsx | Visão de todas as reservas + cancelamento de qualquer reserva. | Controle total sobre o uso das áreas comuns. |
| **Perfil** | PerfilPage.tsx | Igual aos outros perfis: editar próprios dados. | Acesso sem restrições adicionais. |

---

## 5. Componentes UI Reutilizáveis

| Componente | Arquivo | Descrição | Status |
|------------|---------|-----------|--------|
| **PWAInstallButton** | components/PWAInstallButton.tsx | Botão para instalar a PWA. Clica no prompt `beforeinstallprompt`. | Implementado |
| **PWARegisterAndStatus** | components/PWARegisterAndStatus.tsx | Exibe status de registro PWA e botão de instalação. | Implementado |
| **VizinLogo** | components/VizinLogo.tsx | Logo da aplicação, usado no layout e header. | Implementado |
| **create-icon factory** | components/icons/src/ | Factory de 16 ícones customizados (SVG + React). usado em todo o app. | Implementado |
| **AuthFlow** | components/AuthFlow.tsx | Fluxo de login, cadastro e recuperação de senha. | Implementado (com simulação de recovery) |
| **LandingPage** | components/LandingPage.tsx | Página de apresentação pré-auth. Chamada para "Entrar" ou "Cadastrar". | Implementado |
| **HomePage**, **ComunicadosPage**, etc. | components/pages/*.tsx | 10 páginas de módulo da aplicação. | Implementado |

---

## 6. Padrões de Interação

| Padrão | Onde está | Observações |
|--------|-----------|-------------|
| **Toast de feedback** | Todo o app (contexto + serviços) | Padrão `showToast(message, type)` usado após quase toda operação bem-sucedida (login, cadastro, criar reserva, pagar fatura, etc.). |
| **Role-based UI** | AppShell.tsx, todas as páginas | Itens de navegação, botões e seções são exibidos/ocultos baseado no `user.role`. Alguns componentes "grayscale" ou ocultos para roles que não têm permissão de realizar aquela ação. |
| **Sidebar mobile/desktop** | AppShell.tsx | Desktop: sidebar fixa com navegação completa. Mobile: bottom navigation fixo com 5 abas. A transição entre os dois layouts ocorre no breakpoint `768px` (detectado via hook `use-mobile.ts`). |
| **Confirm before destructive action** | Alguns formulários | Exclusão de comunicados, cancelamento de reservas/ocorrências — alguns casos têm confirmação via `window.confirm()` ou modal personalizada, outros vão diretamente à ação (depende do componente). |
| **Validação de formulário** | Vários forms | Usa `useState` + validação manual (não react-hook-form visível — ver 02-arquitetura.md). Alguns campos têm validação inline (CPF formatado, telefone, datas). |

---

## 7. Responsividade e Breakpoints

| Breakpoint | Comportamento | Arquivo/Hook |
|------------|---------------|------------|
| **Acima de 768px** (desktop) | Sidebar lateral visível, navegação por itens fixos. | `use-mobile.ts` detecta `window.innerWidth < 768` → mobile mode. |
| **Abaixo de 768px** (mobile) | Sidebar oculta, bottom navigation fixo com 5 abas. | Mesmo hook `use-mobile` controla a troca de layout. |
| **PWA Install** | Prompt `beforeinstallprompt` pode aparecer em qualquer tamanho, mas a UI do botão `PWAInstallButton.tsx` é otimizada para ser exibida após interação do usuário. | `hooks/usePWAInstall.ts` |

---

## 8. Acessibilidade (Observações)

| Aspecto | Status | Observação |
|---------|--------|------------|
| **Contraste de cores** | Parcial | Variáveis `--vizin-*` definidas em `app/globals.css` com Tailwind CSS 4. Necessária verificação manual com ferramenta de análise (WCAG AA). |
| **Labels de formulário** | Implementado | Campos de formulário (login, cadastro, visitante, reserva) possuem labels associadas aos inputs. |
| **Navegação por keyboard** | Implementado | Tab order definido; navegação sidebar/bottom tabs com setas do teclado. |
| **Leitores de tela** | Não confirmado | Não foi realizada auditoria completa com NVDA/VoiceOver. Alguns componentes podem não ter aria-labels em todos os casos. |
| **Contraste e modo escuro** | Não identificado | Não há evidência de modo escuro (`dark mode`) configurado explicitamente no Tailwind config ou media queries. As variáveis `--vizin-*` podem ser usadas tanto para claro quanto para escuro dependendo da implementação visual. |

---

## 8. Observações Gerais de UX

1. **Dualidade de contexto**: A aplicação depende exclusivamente do `VizinSupabaseContext` para dados reais. O `VizinContext` (localStorage) nunca é instanciado — não afeta a UX, mas indica código inativo.

2. **Seleção de role**: O usuário escolhe seu role (Moradora/Portaria/Síndico) durante o cadastro/login, mas esse role **não é passado** para o Supabase Auth. O role real no banco vem do trigger `handle_new_user` (sempre `'Moradora'`) ou é alterado via `switchRole()` depois. A UI roteia baseado no state local, o que pode causar desync entre o que o usuário acha que é seu role e o que o banco tem.

3. **Pagamento sem gateway**: No módulo financeiro, o botão "Pagar" apenas altera o status para `Pago` no banco. Não há validação visual de que o pagamento realmente ocorreu (ex: QR code PIX gerado, comprovante enviado por e-mail). O usuário só vê o status mudar.

4. **Códigos de retirada/acesso**: Visitantes e encomendas geram códigos alfanuméricos exibidos na tela. O design não inclui funcionalidade de "copiar para área de transferência" via `navigator.clipboard` (embora o `clipboard API` esteja implementado em algumas páginas, não é universal).

5. **Offline**: Em modo offline (Service Worker ativo), a UI ainda exibe mas muitos dados não são atualizados. O usuário pode visualizar comunicações e dados em cache, mas operações que exigem banco falham silenciosamente ou mostram estado de "offline".

---

## 9. Próximos passos para documentação

Os próximos documentos a serem gerados:

1. **08-seguranca.md** — Avaliação de segurança, autenticação, RLS, pontos de atenção (incluindo o problema do role não passado no signIn, pagamentos sem validação externa).
2. **09-problemas-e-pendencias.md** — Problemas identificados, código morto, dependências não utilizadas, brechas.
3. **10-glossario.md** — Glossário de termos usados na auditoria.
