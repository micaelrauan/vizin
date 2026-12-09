# Guia de Deploy — VIZIN na Hostinger (Node.js Web App + GitHub)

Projeto: **VIZIN** — Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Auth, PostgreSQL, Storage, Realtime), PWA.

> **Status:** projeto preparado para produção. Este guia documenta o passo a passo para hospedar na Hostinger. O deploy efetivo depende da execução dos passos abaixo e da confirmação de credenciais de produção.

---

## 1. Pré-requisitos

- Conta na [Hostinger](https://www.hostinger.com.br) com plano que inclui **Node.js Web App**.
- Conta no [GitHub](https://github.com).
- Conta no [Supabase](https://supabase.com) com projeto já criado (banco, Auth, Storage, Realtime).
- Domínio próprio (opcional, recomendado para produção).
- Acesso ao painel da Hostinger (hospedagem > Node.js Web App).

---

## 2. Configuração do GitHub

O repositório já está inicializado com Git (`.git` presente) na branch `main`, com remote `origin` apontando para `github.com/micaelrauan/vizin`. A criação do repositório no GitHub, commits, pushes, tags e releases são de responsabilidade do CTO — este assistente **não executa** `git push` nem qualquer operação de Git que altere o repositório remoto.

Quando autorizado pelo CTO, o push na branch `main` dispara o deploy automático na Hostinger.

**Regras de segurança (não ignorar):**
- Nunca commitar `.env.local`, `.env`, `.npmrc` com tokens, `node_modules/`, `.next/` ou `coverage/`. Eles já estão no `.gitignore`.
- Nunca colocar credenciais reais no GitHub (use `.env.example` com valores demonstrativos).
- Não fazer `force push` e não apagar histórico.

Arquivos que devem estar versionados: `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `app/`, `components/`, `lib/`, `hooks/`, `public/`, `supabase/`, `types/`, `.env.example`, `.gitignore`, `README.md`, `docs/`.

Arquivos que NÃO devem ser versionados (já cobertos pelo `.gitignore`):
- `node_modules/`
- `.next/`
- `.env*` (exceto `.env.example`, que é mantido via `!.env.example`)
- `coverage/`, `*.log`, `.DS_Store`, `.icon-work/`, `tsconfig.tsbuildinfo`

---

## 2.5 Aplicar as migrações do banco (Supabase)

Após criar o projeto no Supabase Dashboard, aplique as migrações versionadas antes de colocar a aplicação em produção:

- Com o Supabase CLI (recomendado): `npx supabase db push` — lê os arquivos de `supabase/migrations/` e aplica no projeto remoto na ordem numérica.
- Sem o CLI: abra o **Editor SQL** do Supabase Dashboard e execute os arquivos SQL de `supabase/migrations/` na ordem (001 a 010).
- Opcional: carregue dados iniciais com `npx supabase db seed` (`supabase/seed.sql`).

Não pule este passo: sem as tabelas (ex.: `profiles`, `condominiums`, `invoices`) a aplicação não funciona em produção.

---

## 3. Criação do Node.js Web App na Hostinger

1. Acesse o painel da Hostinger > Hospedagem > **Node.js Web App**.
2. Clique em **"Adicionar aplicativo Node.js"** ou similar.
3. Escolha a região e defina o diretório da aplicação (geralmente a raiz do repositório).
4. Selecione a versão do **Node.js 22 LTS** (ou a mais próxima disponível >= 22).
5. Conecte o repositório do GitHub (autorize o GitHub na Hostinger).

> O Vizin não usa Dockerfile para este fluxo. O Node.js Web App da Hostinger constrói a partir do código-fonte usando os scripts do `package.json`.

---

## 4. Importação do repositório

No painel da Hostinger:

1. Escolha **"Importar de GitHub"** / conectar repositório.
2. Selecione o repositório `vizin`.
3. Selecione a **branch de produção** (`main`).
4. O painel da Hostinger fará o clone e usará os comandos definidos abaixo.

---

## 5. Branch de produção

- Branch principal: **`main`**.
- O deploy automático é disparado a cada push em `main`.
- Não use `main` para desenvolvimento direto; prefira branches de feature e PRs.

---

## 6. Versão do Node.js

- **Node.js 22 LTS** (alvo de produção na Hostinger).
- O projeto foi desenvolvido/testado localmente em Node 26.x, mas é compatível com Node 22 LTS (Next.js 15 exige Node >= 18.17).
- Confirme a versão selecionada no painel da Hostinger após criar o app.

---

## 7. Comandos da aplicação (Hostinger)

Configure no painel da Hostinger (Node.js Web App > Comandos / Startup):

| Etapa | Comando |
|-------|---------|
| Instalação | `npm ci` |
| Build | `npm run build` |
| Inicialização | `npm run start` |

Observações:
- O `start` executa `next start`, que **usa automaticamente a variável `PORT`** fornecida pela Hostinger. Não é necessário passar `-p $PORT`, mas funciona também: `npm run start -- -p $PORT`.
- Não use `output: "export"` (o site não é estático). O Vizin depende de recursos de servidor (SSR) do Next.js.
- Não é necessário `output: "standalone"` para este fluxo; a configuração foi removida para que `next start` funcione limpo na porta `PORT`.

---

## 8. Variáveis de ambiente

Defina no painel da Hostinger (Node.js Web App > Variáveis de ambiente), **sem aspas** conforme o painel exigir:

| Variável | Obrigatória | Observação |
|----------|-------------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto Supabase (`https://xxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave pública anônima do Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sim | Se o projeto Supabase fornecer, tem preferência sobre a anon key |
| `NEXT_PUBLIC_APP_URL` | Não | URL pública de produção (convenção; não lida pelo código desta versão) |
| `APP_URL` | Não | Mesma URL acima (convenção; não lida pelo código desta versão) |
| `PORT` | Não | Fornecida automaticamente pela Hostinger (não definir manualmente) |

**Regras:**
- Nunca definir `SUPABASE_SERVICE_ROLE_KEY` como `NEXT_PUBLIC_*`. Esta versão do Vizin não usa service role no código; se precisar no futuro, defina apenas como variável server-side na Hostinger.
- Os valores devem ser os reais do Supabase (produção), nunca os demonstrativos do `.env.example`.

---

## 9. Configuração do domínio

1. No painel da Hostinger, adicione o domínio ao Node.js Web App (Domínios > Gerenciar / Adicionar domínio).
2. Aponte os registros DNS (A/CNAME) do domínio para o IP/alvo informado pela Hostinger.
3. Aguarde a propagação DNS.
4. Atualize `NEXT_PUBLIC_APP_URL` e `APP_URL` com o domínio final.

---

## 10. Configuração de HTTPS

- O Node.js Web App da Hostinger provê HTTPS automático (certificado SSL) para domínios adicionados no painel.
- Forçar HTTPS: configure redirecionamento HTTP → HTTPS no painel da Hostinger quando disponível.
- O Next.js já gera as tags de PWA e manifest com caminhos relativos (`/manifest.webmanifest`, `/sw.js`), que funcionam sobre HTTPS.
- Após ativar HTTPS, atualize as URLs de redirecionamento no Supabase (ver seção 11).

---

## 11. URLs permitidas no Supabase Auth

No Dashboard do Supabase > Authentication > URL Configuration:

- **Site URL:** `https://vizin.seudominio.com.br` (seu domínio de produção)
- **Redirect URLs:** adicione:
  - `https://vizin.seudominio.com.br/auth/callback` (ou a rota de callback usada)
  - `http://localhost:3000` (para desenvolvimento local)

Sem esses redirect URLs, o login/cadastro com redirecionamento do Supabase Auth **não funcionarão em produção**, incluindo o link de recuperação/redefinição de senha enviado por e-mail, que é rejeitado. RLS (Row Level Security) deve continuar **habilitado** nas tabelas do Supabase — não desabilite políticas de segurança para facilitar o deploy.

---

## 12. Como verificar logs

No painel da Hostinger > Node.js Web App > seu aplicativo > **Logs**:
- Logs de build (`npm run build`).
- Logs de inicialização (`npm run start` / `next start`).
- Logs de stdout/stderr da aplicação em runtime.
- Erros de porta (`PORT`), variáveis de ambiente ausentes e falhas de conexão com o Supabase aparecem aqui.

---

## 13. Como fazer rollback

O Node.js Web App da Hostinger implanta a partir do commit da branch configurada (`main`):

1. **Reverter código:** faça `git revert` do commit problemático na branch `main` e faça push (ou faça merge de um PR que restaure a versão anterior).
2. A Hostinger detecta o novo push e dispara o deploy automático da versão revertida.
3. Se não houver deploy automático, acione o **redeploy** manual no painel da Hostinger.

Não há rollback "de um clique" garantido no plano Node.js Web App; o rollback é feito via Git (revert + push).

---

## 14. Deploy automático após um push

1. Desenvolve em uma branch de feature e abre um Pull Request para `main`.
2. Após revisão e merge em `main`, a Hostinger (conectada ao GitHub) detecta o push.
3. Executa automaticamente: `npm ci` → `npm run build` → inicia o servidor com `npm start` (usando `PORT`).
4. A aplicação fica disponível no domínio configurado.
5. Verifique no painel de logs que o build terminou com sucesso e o servidor está "Ready".

---

## 15. Resultado dos testes obrigatórios (execução local)

Todos os testes abaixo foram executados com sucesso localmente antes deste guia ser finalizado:

| Teste | Comando | Resultado |
|-------|---------|-----------|
| Instalação limpa | `npm ci` (diretório temp, lockfile) | ✅ Sucesso — `package-lock.json` sincronizado com `package.json` |
| TypeScript | `tsc --noEmit` (script `typecheck`) | ✅ Sucesso |
| Lint | `eslint .` (script `lint`) | ✅ Sucesso |
| Build de produção | `npm run build` | ✅ Sucesso |
| Inicialização produção | `next start` na porta `PORT` | ✅ Sucesso (responde na porta configurada) |
| Rota principal | `GET /` | ✅ HTTP 200 (HTML renderizado pelo servidor) |
| Manifest PWA | `GET /manifest.webmanifest` | ✅ HTTP 200 (`application/manifest+json`) |
| Service Worker | `GET /sw.js` | ✅ HTTP 200 (`application/javascript`, cache `no-cache`) |
| Assets estáticos | ícones e imagens `/public` | ✅ HTTP 200 |
| Carregamento do Supabase | Inicialização do cliente browser/server | ✅ Código inicializa com as variáveis de ambiente |

**Testes pendentes (requerem credenciais de produção / ambiente de teste):**
- Autenticação real (login/cadastro/logout) com Supabase de produção — depende de `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` reais e URLs de redirect configuradas.
- Envio de e-mail de confirmação/redefinição de senha do Supabase Auth — depende da configuração de e-mail no Supabase.
- Upload/acesso ao Supabase Storage — depende dos buckets e políticas RLS criadas no projeto Supabase.
- Realtime — depende do projeto Supabase com Realtime habilitado.

---

## 16. Pendências que impedem a publicação

1. **Repositório Git não inicializado:** não há `.git` nem remote configurado localmente. É necessário executar `git init`, associar o remote do GitHub e fazer push (pendente de sua autorização explícita — este assistente não executa push).
2. **Credenciais de produção não configuradas:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ou `PUBLISHABLE_KEY`) e `NEXT_PUBLIC_APP_URL` ainda não estão definidas na Hostinger nem no `.env.local` de produção.
3. **Projeto Supabase de produção:** ainda não confirmado que existe um projeto Supabase de produção com migrations aplicadas, buckets de Storage criados, RLS habilitado e URLs de redirect configuradas.
4. **Domínio e HTTPS:** ainda não configurados na Hostinger (opcional, mas recomendado para produção).
5. **Teste de autenticação real:** não executado por falta de credenciais de teste de produção.

---

## 17. Resumo das alterações feitas para preparação

- `next.config.ts`: removido `output: 'standalone'` (não exigido pelo fluxo Hostinger e incompatível com `next start` na porta `PORT`).
- `package.json`: adicionado script `typecheck` (`tsc --noEmit`).
- `.env.example`: atualizado com as variáveis realmente usadas pelo código (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, `APP_URL`) e notas de segurança; somente valores demonstrativos.
- `.gitignore`: mantido e verificado (ignora `.env*`, `node_modules/`, `.next/`, `coverage/`, logs; mantém `.env.example` versionado).
