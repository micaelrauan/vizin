# 10 — Glossário

> **Status da documentação:** Completa (baseada em análise de código-fonte real)
> **Projeto:** Vizin — Seu condomínio conectado
> **Data da auditoria:** 08/12/2026

---

## 1. Termos Técnicos do Projeto

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **BaaS** | Backend as a Service. modelo onde o provedor (Supabase) gerencia o banco de dados, autenticação, storage e outras serviços de backend, permitindo que o frontend se concentre na UI e lógica de negócio. | Todo o backend do Vizin (auth, banco, storage, realtime) é delegado ao Supabase. |
| **SPA** | Single Page Application. aplicação que carrega uma única página HTML e atualiza dinamicamente o conteúdo à medida que o usuário interage. | O Vizin é uma SPA dentro do Next.js App Router. |
| **PWA** | Progressive Web App. aplicação web que comporta como um aplicativo nativo, com suporte a offline, push notifications e instalação na tela inicial. | O Vizin é uma PWA com Service Worker (`public/sw.js`) e Web App Manifest. |
| **RLS** | Row Level Security. políticas de segurança no nível de linha do banco de dados PostgreSQL, que restringem quais linhas um usuário pode ver ou modificar. | As RLS policies estão definidas em `supabase/migrations/009_rls_policies.sql` e governam o acesso a todas as tabelas. |
| **Trigger** | Gatilho de banco de dados. função que é executada automaticamente quando ocorre um evento (INSERT, UPDATE, DELETE) em uma tabela. | No Vizin: trigger `handle_new_user` (cria profile ao cadastrar usuário) e trigger `updated_at` (atualiza timestamp em todas as tabelas). |
| **SPA (Next.js)** | Server Side Rendering + Static Generation. O Next.js 15 usa App Router com renderização no servidor e/ou geração estática. | A aplicação usa `output: 'standalone'` e renderização client-side dentro do App Router. |
| **Context React** | Padrão de gerenciamento de estado React onde um provedor (`Provider`) disponibiliza valores de estado para todos os descendentes da árvore de componentes, acessíveis via hook (`useContext`). | O Vizin tem dois contextos: `VizinSupabaseContext` (ativo, conectado ao Supabase) e `VizinContext` (inativo, usa localStorage). |
| **JWT** | JSON Web Token. padrão aberto para representação de informações seguras entre duas partes. Usado pela Supabase Auth para manter a sessão do usuário. | O cliente browser do Supabase armazena o JWT em cookies e o envia nas requisições API. |
| **metadata (Auth)** | Dados adicionais enviados junto com o login/signup do Supabase Auth, armazenados no perfil do usuário. | No Vizin, o `selectedRole` deveria ser enviado como metadata, mas **não está sendo passado** na chamada de signIn. |
| **CRUD** | Create, Read, Update, Delete. operações fundamentais de manipulação de dados em banco de dados. | Todas as entidades do Vizin (notices, visitors, reservations, occurrences, packages, invoices) possuem operações CRUD implementadas. |

---

## 2. Componentes e Arquivos

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **AppShell** | Componente React que define o layout principal da aplicação: sidebar desktop, navegação mobile, notificações, toast, botão PWA. | Localizado em `components/AppShell.tsx`. Gerencia o roteamento interno e exibe conteúdo diferente baseado no `user.role`. |
| **VizinSupabaseContext** | Provedor de contexto React principal, conectado ao Supabase Real. Gerencia estado global, autenticação e todas as entidades (notices, visitors, reservations, occurrences, packages, invoices). | Localizado em `lib/vizin-supabase-context.tsx`. Usado ativamente em `app/page.tsx`. |
| **VizinContext** | Provedor de contexto alternativo que usa `localStorage` (`vizin_app_state_v1`) para persistência com dados mockados de `vizin-data.ts`. **Não é instanciado** no fluxo principal da aplicação. | Localizado em `lib/vizin-context.tsx`. Considerado código morto / não utilizado. |
| **vizin-data.ts** | Arquivo com dados iniciais mockados (notices, visitors, reservations, occurrences, packages, invoices). Usado apenas pelo `VizinContext`. | Localizado em `lib/vizin-data.ts`. Considerado código morto em fluxo ativo. |
| **AuthFlow** | Componente que gerencia o fluxo de autenticação: login, cadastro, recuperação de senha. | Localizado em `components/AuthFlow.tsx`. |
| **supabase-service** | Camada de serviços que chama o cliente Supabase para operações CRUD por entidade (notices, visitors, etc.). | Localizado em `lib/services/supabase-service.ts`. |
| **PWARegisterAndStatus** | Componente que exibe status de registro PWA e botão de instalação. | Localizado em `components/PWARegisterAndStatus.tsx`. |
| **LandingPage** | Página de apresentação exibida antes da autenticação. Contém chamada para "Entrar" ou "Cadastrar". | Localizada em `components/LandingPage.tsx`. |

---

## 3. Funcionalidades

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **login** | Ação de autenticação do usuário usando e-mail e senha. | Implementado via `supabase-auth.signIn()` em `AuthFlow.tsx`. |
| **signup** | Cadastro de novo usuário no sistema. | Implementado via `supabase-auth.signUp()` com metadata (name, short_name, cpf, phone, condominium, block, apartment). |
| **switchRole** | Função que altera o role do usuário (Moradora/Portaria/Síndico). | Implementada no contexto e no banco. O role inicial vem do trigger `handle_new_user` como `'Moradora'`. |
| **addVisitor** | Cadastro de um novo visitante no sistema. Gera um código de acesso único. | Implementado no contexto/serviço Supabase. |
| **validateVisitorCode** | Validação de código de visitante na entrada. | Implementado no contexto/serviço Supabase. |
| **markVisitorArrived** | Marcação de que um visitante chegou ao condomínio. | Implementado no contexto/serviço Supabase. |
| **createReservation** | Reserva de uma área comum (salão, churrasqueira, quadra, gourmet). | Implementado no contexto/serviço Supabase. |
| **addPackage** | Registro de uma encomenda recebida na portaria. | Implementado no contexto/serviço Supabase. |
| **confirmPackagePickup** | Confirmação de retirada de encomenda pelo morador usando código. | Implementado no contexto/serviço Supabase. |
| **payInvoice** | Registro de pagamento de fatura/boleto. Altera status para `Pago` no banco. | Implementado, mas **sem validação de pagamento externo**. |
| **publishNotice** | Publicação de comunicado oficial pelo síndico. | Implementado no contexto/serviço Supabase. |
| **addOccurrence** | Reporte de uma ocorrência (barulho, manutenção, segurança) por um morador. | Implementado no contexto/serviço Supabase. |

---

## 4. Tecnologias e Dependências

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **Next.js** | Framework React para produção, com roteamento, renderização SSR/SSG e API routes. | Versão 15.4.9. Usado para o App Router, layout e páginas. |
| **React** | Biblioteca JavaScript para construção de interfaces declarativas. | Versão 19.2.1. |
| **TypeScript** | Superset tipado da linguagem JavaScript. | Versão 5.9.3. `strict: true` no tsconfig. |
| **Tailwind CSS** | Framework CSS utilitário para construção de interfaces rápidas e responsivas. | Versão 4.1.11. Configuração em `postcss.config.mjs`. |
| **Supabase** | BaaS (Backend as a Service) que fornece Auth, PostgreSQL, Storage, Realtime e RLS. | Cliente browser (`@supabase/ssr` 0.12.7) e service role key. |
| **Framer Motion** | Biblioteca de animações para React. | Versões 15.0.1 (frontend) e 12.23.24 (animações). |
| **lucide-react** | Biblioteca de ícones simples e consistentes para React. | Versão 0.553.0. |
| **@google/genai** | Cliente da Google Gen AI. | Listado em `package.json` (`^2.4.0`) mas **não usado** no código-fonte analisado. |
| **firebase-tools** | CLI do Firebase. | Em `devDependencies` (`^15.0.0`) mas **não usado** no código. |
| **@hookform/resolvers** | Resolvedores de validação para react-hook-form. | Instalado em `package.json` mas **não usado** nos formulários (usam `useState` manual). |

---

## 5. Perfis de Usuário

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **Moradora** | Perfil de residente do condomínio. Acesso a funcionalidades de moradia: comunicados, visitantes, reservas, ocorrências, encomendas, financeiro pessoal. | Role inicial criado pelo trigger `handle_new_user` como `'Moradora'`. |
| **Portaria** | Perfil responsável pela guarita e controle de acesso. Acesso a funcionalidades de portaria: cadastro de visitantes, registro de encomendas, visão completa de ocorrências e faturas. | Selecionado na UI durante cadastro/login, mas **não passa** para o auth do Supabase. |
| **Síndico** | Perfil de administração do condomínio. Acesso total: publicar comunicados, gerenciar ocorrências, ver todas as faturas, visualizar todos os visitantes e reservas. | Role alterada via `switchRole()` após cadastro inicial. |

---

## 6. Termos de Segurança e Banco de Dados

| Termo | Definição | Contexto no Vizin |
|-------|-----------|-------------------|
| **JWT (JSON Web Token)** | Token de autorização assinado que representa a sessão do usuário. Usado pelo Supabase Auth para manter o usuário logado entre requisições. | Armazenado em cookies pelo cliente browser (`createBrowserClient`). |
| **RLS Policy** | Polícia de Row Level Security no PostgreSQL. Define quem pode ler/linhas de cada tabela baseado no `auth.role()` e outras funções. | Definidas em `supabase/migrations/009_rls_policies.sql`. Governam acesso a todas as tabelas. |
| **Trigger `handle_new_user`** | Trigger `AFTER INSERT` na tabela `auth.users`. Cria automaticamente um registro na tabela `profiles` ao cadastrar um novo usuário, com `role = 'Moradora'` e `condominium_id` padrão. | Migração 001. |
| **Trigger `updated_at`** | Trigger `BEFORE UPDATE` em tabelas principais. Atualiza automaticamente o campo `updated_at` com `CURRENT_TIMESTAMP`. | Aplicado em todas as tabelas principais (migrações 001+). |
| **Profile** | Tabela `profiles` que estende os dados do `auth.users` com campos adicionais: role, condominium_id, block, apartment, name, short_name, cpf, phone. | Coresa pelo trigger `handle_new_user`. Usada para RLS policies. |
| **Foreign Key** | Restrição de chave estrangeira que garante referência entre tabelas. | No Vizin: `profiles.user_id → auth.users`, `profiles.condominium_id → condominiums`, etc. |

---

## 7. Estado da Arte

| Termo | Definição | Status no Vizin |
|-------|-----------|-------------------|
| **Código morto / não utilizado** | Arquivo ou função existente no repositório, mas não chamada em nenhum fluxo ativo. | `VizinContext` + `vizin-data.ts`, `@google/genai`, `firebase-tools`, `@hookform/resolvers` (uso inconsistente). |
| **Dependência residuária** | Pacote npm instalado mas sem imports ou uso confirmado no código-fonte. | `@google/genai`, `firebase-tools`. |
| **Funcionalidade parcialmente implementada** | Funcionalidade com código presente, mas com lacunas, simulações ou comportamento incompleto. | Recuperação de senha (simulada), role não passado no signIn, validação de formulário manual vs react-hook-form. |

---

## 8. Siglas Comuns

| Sigla | Expansão |
|-------|----------|
| BaaS | Backend as a Service |
| CRM | Customer Relationship Management (não aplicado diretamente no Vizin, mas termos semelhantes aparecem em "faturamento") |
| CSS | Cascading Style Sheets |
| DB | Database |
| E2E | End to End |
| FK | Foreign Key |
| FTP | File Transfer Protocol (não aplicado; usa Supabase Storage) |
| GDPR | General Data Protection Regulation (não explicitamente configurado no código) |
| API | Application Programming Interface |
| JWT | JSON Web Token |
| LNCS | Large Node Code Structure (não aplicado) |
| PWA | Progressive Web App |
| RLS | Row Level Security |
| SDK | Software Development Kit |
| SQL | Structured Query Language |
| UI | User Interface |
| UX | User Experience |
| VR | Virtual Reality (não aplicado) |

---

## 9. Referências Cruzadas

| Documento | Seção | Descrição |
|-----------|-------|-----------|
| `01-visao-geral.md` | 1-9 | Visão geral do sistema, propósito, entidades. |
| `02-arquitetura.md` | 1-10 | Stack tecnológica, estrutura de pastas, arquitetura de camadas. |
| `03-funcionalidades.md` | 1-13 | Todas as funcionalidades classificadas por status. |
| `04-regras-de-negocio.md` | 1-9 | Regras de negócio e políticas RLS por tabela. |
| `05-banco-de-dados.md` | 1-7 | Esquema do PostgreSQL, migrações, triggers. |
| `06-fluxos-do-sistema.md` | 1-9 | Fluxos completos usuário → banco → UI para cada módulo. |
| `07-frontend-ux.md` | 1-9 | Análise da interface do usuário e experiência. |
| `08-seguranca.md` | 1-8 | Avaliação de segurança, autenticação, RLS, pontos de atenção. |
| `09-problemas-e-pendencias.md` | 1-9 | Problemas identificados, código morto, dependências não utilizadas. |

---

## 10. Como usar este glossário

Este glossário foi criado para ser lido em conjunto com os outros documentos da auditoria (01 a 09). Cada termo foi definido no contexto específico do projeto Vizin, e não como definição geral de dicionário. Para melhor compreensão:

1. Comece pelo documento `01-visao-geral.md` para entender o propósito do projeto.
2. Consulte `02-arquitetura.md` para a stack tecnológica.
3. Use `03-funcionalidades.md` para entender o que cada funcionalidade faz.
4. Consulte os documentos específicos (04 a 08) para detalhes técnicos profundos.
5. Use `10-glossario.md` como referência rápida de termos e siglas.

---
