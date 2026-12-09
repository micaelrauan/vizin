# 01 — Visão Geral e Propósito do Sistema

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. O que é o Vizin

O **Vizin** é uma aplicação full-stack para gestão de condomínios residenciais, conectando três perfis de usuários em uma única plataforma:

| Perfil | Papel no condomínio |
|--------|---------------------|
| **Moradora** | Residente que usa o app para acompanhar o dia a dia do condomínio |
| **Portaria** | Responsável pela guarita, controle de acesso e entregas |
| **Síndico** | Administração do condomínio, publicação de comunicados e gestão de ocorrências |

O sistema é descrito no `README.md` como: *"Aplicação completa para gestão de condomínios residenciais, conectando moradores, síndico e portaria em uma única plataforma."*

---

## 2. Propósito e problemas que resolve

O Vizin centraliza em um único aplicativo (PWA) funcionalidades que, em condomínios tradicionais, ficam dispersas entre grupos de WhatsApp, avisos físicos no mural, planilhas e registros de papel:

- **Comunicação:** Comunicados oficiais do síndico chegam a todos os moradores com rastreamento de leitura.
- **Controle de acesso:** Visitantes e prestadores recebem códigos de autorização digitais que a portaria valida na entrada.
- **Reservas de áreas comuns:** Salão, churrasqueira, quadra e espaço gourmet podem ser reservados por dia e turno.
- **Ocorrências:** Moradores reportam problemas (barulho, manutenção, segurança) e acompanham o status até a conclusão.
- **Encomendas:** A portaria registra entregas e os moradores confirmam a retirada com código de retirada.
- **Financeiro:** Boletos/mensalidades com código de barras, PIX e registro de pagamento.

---

## 3. Público-alvo

O sistema é direcionado a um condomínio específico (conforme indicado no `README.md`: *"destinado ao uso do condomínio Residencial Jardim*"):

- **Moradores:** acessam comunicados, reservam espaços, registram visitantes, abrem ocorrências, consultam encomendas e pagam boletos.
- **Portaria:** valida códigos de visitantes, registra encomendas, controla entradas e saídas.
- **Síndico:** publica comunicados, gerencia ocorrências, acompanha reservas e visualiza indicadores operacionais.

---

## 4. Modelo de entrega

- **Tipo:** PWA (Progressive Web App) — instalável em dispositivos móveis e desktop.
- **Execução:** Executado no navegador via Next.js com renderização client-side.
- **Instalação:** Possui botão "Instalar app VIZIN" que aciona o prompt `beforeinstallprompt` do navegador; em iOS, exibe guia de "Adicionar à tela de início".
- **Offline:** Service Worker (`public/sw.js`) faz cache de assets estáticos e exibe aviso "Modo offline" quando não há conexão.
- **Deploy recomendado:** Vercel (conforme `README.md`); também há Dockerfile documentado.

---

## 5. Principais entidades de negócio

| Entidade | Descrição resumida |
|----------|-------------------|
| Condomínio | Unidade administrativa (ex: Residencial Jardim) |
| Perfil/Usuário | Pessoa cadastrada com papel (Moradora/Portaria/Síndico), bloco e apartamento |
| Espaço comum | Área reservável (salão, churrasqueira, quadra, gourmet) |
| Reserva | Agendamento de espaço por data e turno |
| Comunicado | Aviso oficial publicado pelo síndico |
| Visitante | Pessoa autorizada a entrar, com código de acesso |
| Ocorrência | Solicitação/report de problema por um morador |
| Encomenda | Pacote recebido na portaria para um apartamento |
| Fatura/Informe | Boleto/mensalidade condominial |
| Preferências de notificação | Quais avisos o usuário deseja receber |
| Preferências de privacidade | Controle de visibilidade de dados do usuário |

---

## 6. Escopo desta auditoria

Esta auditoria cobre exclusivamente o que está **implementado no código-fonte** do repositório `vizin`. Não inclui:

- Funcionalidades apenas mencionadas no `README.md` que não tenham correspondência no código.
- Planos futuros não codificados.
- Integrações com serviços de pagamento reais (o pagamento de boleto é apenas um registro de status no banco, não uma integração com gateway de pagamento).

## 7. Legenda de status usada nesta documentação

Ao longo dos documentos, cada item é classificado em um dos seguintes status:

| Status | Significado |
|--------|-------------|
| **Implementado** | Funcionalidade ou regra presente e operante no código-fonte. |
| **Parcialmente implementado** | Existe código, mas há lacunas, simulações ou comportamento incompleto. |
| **Não identificado / ausente** | Não há evidência no código de que a funcionalidade ou regra exista. |
| **Código morto / não utilizado** | Arquivo ou função existe no repositório mas não é chamado em nenhum fluxo ativo. |

---

## 8. Resumo executivo

O Vizin é uma aplicação Next.js 15 + Supabase com arquitetura de cliente único (SPA dentro do App Router), autenticação via Supabase Auth, Row Level Security (RLS) no banco de dados, PWA com service worker, e uma interface dividida por papéis de usuário (Moradora, Portaria, Síndico). Possui dois sistemas de contexto React — um conectado ao Supabase real (`vizin-supabase-context.tsx`) e outro com dados simulados em `localStorage` (`vizin-context.tsx`) que parece não estar mais em uso ativo no fluxo principal da aplicação.

---

## 9. Arquivos de referência analisados

- `README.md` — Visão geral do produto, stack, tabelas, instruções de setup
- `package.json` — Dependências e scripts
- `next.config.ts` — Configuração Next.js (standalone output, headers SW, imagens remotas)
- `supabase/migrations/001_*.sql` a `010_*.sql` — Estrutura do banco de dados
- `supabase/seed.sql` — Dados iniciais (seed)
- `supabase/config.toml` — Configuração do Supabase CLI local
- `lib/vizin-supabase-context.tsx` — Contexto principal de estado e negócio (Supabase)
- `lib/vizin-context.tsx` — Contexto alternativo com dados mockados (não utilizado no fluxo principal)
- `lib/vizin-data.ts` — Dados iniciais mockados (notices, visitors, reservations, occurrences, packages, invoices)
- `lib/vizin-types.ts` — Tipos TypeScript da aplicação
- `lib/services/supabase-service.ts` — Camada de serviços Supabase (CRUD de todas as entidades)
- `app/page.tsx`, `app/layout.tsx` — Entrada da aplicação e raiz
- `components/AppShell.tsx` — Layout principal com navegação e roteamento de páginas
- `components/AuthFlow.tsx` — Fluxo de login, cadastro e recuperação de senha
- `components/LandingPage.tsx` — Página de apresentação pré-auth
- `components/pages/*.tsx` — 10 páginas de módulo da aplicação
- `public/sw.js` — Service Worker da PWA
- `public/manifest.ts` — Manifesto da PWA