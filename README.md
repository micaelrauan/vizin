# VIZIN — Seu condomínio conectado

Aplicação completa para gestão de condomínios residenciais, conectando moradores, síndico e portaria em uma única plataforma.

## 📋 Visão Geral

O VIZIN é uma aplicação full stack que permite:

- **Moradores**: visualizar comunicados, reservar espaços comuns, registrar visitantes, acompanhar ocorrências, consultar encomendas e pagar boletos.
- **Portaria**: validar códigos de visitantes, registrar encomendas, controlar entradas e saídas.
- **Síndico**: publicar comunicados, gerenciar ocorrências, acompanhar reservas e visualizar indicadores operacionais.

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|--------|------------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| Backend / Infra | Supabase (PostgreSQL, Auth, Storage, Realtime, RLS) |
| Animações | motion (framer-motion) |
| Ícones | lucide-react, SVG customizados |
| PWA | Service Worker, Web App Manifest |

## 📁 Estrutura de Diretórios

```
vizin/
├── app/                    # Next.js App Router (pages, layout, metadata)
├── components/             # Componentes React (páginas, UI compartilhada)
│   ├── pages/              # Páginas da aplicação
│   └── icons/              # Ícones SVG customizados
├── hooks/                  # Hooks customizados (use-mobile, usePWAInstall)
├── lib/
│   ├── supabase/           # Cliente Supabase (server, browser, tipos)
│   ├── services/           # Camada de serviços de negócio
│   ├── vizin-types.ts      # Tipos TypeScript da aplicação
│   ├── vizin-supabase-context.tsx  # Contexto de auth e dados Supabase
│   └── utils.ts            # Utilitários (cn)
├── public/                 # Assets estáticos (ícones, PWA, imagens)
├── supabase/               # Banco de dados e configuração Supabase
│   ├── config.toml         # Configuração do Supabase CLI
│   ├── migrations/         # Migrations SQL versionadas (001-010)
│   └── seed.sql            # Dados iniciais (seed)
├── types/                  # Declarações de tipo globais
├── .env.example            # Exemplo de variáveis de ambiente
├── next.config.ts          # Configuração Next.js
├── tsconfig.json           # Configuração TypeScript
└── package.json            # Dependências e scripts
```

## 🚀 Pré-requisitos

- Node.js 20 ou superior
- npm ou pnpm
- Conta no [Supabase](https://supabase.com)

## ⚙️ Instalação

### 1. Clone o repositório e instale dependências

```bash
npm install
```

### 2. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env.local`:

```bash
cp .env.example .env.local
```

Edite o `.env.local` com suas credenciais do Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role-somente-servidor
APP_URL=http://localhost:3000
```

### 3. Configure o Supabase

1. Crie um projeto no [Supabase Dashboard](https://app.supabase.com).
2. Execute as migrations na ordem:

```bash
npx supabase db push
```

Ou execute manualmente os arquivos SQL em `supabase/migrations/` no Editor SQL do Supabase.

3. Configure o Storage (buckets):
   - `ocorrencias-imagens` (privado)
   - `avisos-imagens` (público)
   - `perfis-avatares` (público)

4. Opcional: carregue o seed para dados iniciais:

```bash
npx supabase db seed
```

### 4. Execute localmente

```bash
npm run dev
```

Acesse: http://localhost:3000

## 🗄️ Banco de Dados

### Tabelas

| Tabela | Descrição |
|--------|-----------|
| `condominiums` | Condomínios cadastrados |
| `profiles` | Perfis de usuários (estende auth.users) |
| `spaces` | Espaços comuns (salão, churrasqueira, quadra, gourmet) |
| `reservations` | Reservas de espaços comuns |
| `notices` | Comunicados publicados |
| `notice_reads` | Rastreamento de leitura de comunicados |
| `visitors` | Visitantes autorizados |
| `occurrences` | Ocorrências (manutenção, segurança, barulho) |
| `packages` | Encomendas recebidas na portaria |
| `invoices` | Boletos/mensalidades |
| `notification_prefs` | Preferências de notificação |
| `privacy_prefs` | Preferências de privacidade |

### Segurança (RLS)

Todas as tabelas possuem Row Level Security habilitado com políticas granulares:

- Moradores veem apenas dados do próprio condomínio
- Síndicos gerenciam comunicados, ocorrências e reservas
- Portaria gerencia visitantes e encomendas
- Usuários só editam seu próprio perfil e preferências

## 🔐 Autenticação

Utiliza exclusivamente **Supabase Auth**:

- Cadastro de novo usuário com criação automática de profile
- Login com e-mail/senha
- Recuperação de senha por e-mail
- Logout e persistência de sessão
- Redirecionamento automático baseado no papel (Moradora/Portaria/Síndico)

## 📦 Scripts Disponíveis

```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build de produção
npm run start    # Servidor de produção
npm run lint     # Linter ESLint
```

## 📱 PWA

O VIZIN é uma Progressive Web App:

- Instalável em dispositivos móveis e desktop
- Funciona offline (cache de assets estáticos)
- Ícones e splash screen configurados

## 🚀 Deploy

### Vercel (recomendado)

1. Conecte o repositório ao [Vercel](https://vercel.com).
2. Adicione as variáveis de ambiente no dashboard da Vercel.
3. Faça o deploy automático a cada push.

### Docker

```dockerfile
FROM node:20
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📄 Licença

Este projeto é privado e destinado ao uso do condomínio Residencial Jardim.

---

Desenvolvido com foco em segurança, usabilidade e persistência real de dados via Supabase.
