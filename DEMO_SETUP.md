# VIZIN - Guia de Configuração de Demonstração

Este documento explica como configurar o ambiente de demonstração completo do VIZIN com dados realistas.

---

## 📋 Contas de Demonstração

Todas as contas usam a senha padrão: **`demo123456`**

| Perfil | Email | Papel | Bloco/Apto |
|--------|-------|-------|------------|
| **Síndico** | `carlos@residencialjardim.com.br` | Síndico | — |
| **Portaria** | `portaria@residencialjardim.com.br` | Portaria | — |
| **Morador 1** | `ana@email.com` | Morador(a) | Bloco A, Apto 101 |
| **Morador 2** | `bruno@email.com` | Morador(a) | Bloco A, Apto 102 |
| **Morador 3** | `carla@email.com` | Morador(a) | Bloco B, Apto 201 |
| **Morador 4** | `daniel@email.com` | Morador(a) | Bloco B, Apto 202 |
| **Morador 5** | `elaine@email.com` | Morador(a) | Bloco C, Apto 301 |

---

## 🚀 Método 1: Script Automatizado (Recomendado)

### Pré-requisitos
```bash
# Instalar dependências
npm install @supabase/supabase-js dotenv
```

### Configuração
1. Copie `.env.example` para `.env.local` e preencha:
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key-aqui
```

2. Execute o script:
```bash
node scripts/setup-demo-users.js
```

O script:
- ✅ Cria os 7 usuários no Supabase Auth
- ✅ Aguarda o trigger criar os profiles
- ✅ Tenta executar o seed SQL
- ✅ Verifica a configuração final

---

## 🛠 Método 2: Manual via Supabase Dashboard + SQL

### Passo 1: Criar usuários no Auth
No Supabase Dashboard → **Authentication** → **Users** → **Add user**:

1. **Carlos Mendes** (Síndico)
   - Email: `carlos@residencialjardim.com.br`
   - Password: `demo123456`
   - Email Confirm: ✅
   - User Metadata:
   ```json
   {
     "name": "Carlos Mendes",
     "short_name": "Carlos",
     "cpf": "123.456.789-00",
     "phone": "(85) 99000-0000",
     "condominium": "Residencial Jardim",
     "block": "",
     "apartment": "",
     "role": "Síndico"
   }
   ```

2. **João da Portaria** (Portaria)
   - Email: `portaria@residencialjardim.com.br`
   - Password: `demo123456`
   - User Metadata: similar, role: `"Portaria"`

3. **5 Moradores** (Ana, Bruno, Carla, Daniel, Elaine)
   - Emails: `ana@email.com`, `bruno@email.com`, etc.
   - Password: `demo123456`
   - User Metadata: role: `"Morador(a)"`, com block/apartment correspondentes

### Passo 2: Executar Seed SQL
No Supabase Dashboard → **SQL Editor** → **New Query**:

Copie e cole o conteúdo de `supabase/seed.sql` e execute.

Ou via CLI:
```bash
supabase db seed
# OU
psql -h <host> -U postgres -d postgres -f supabase/seed.sql
```

---

## 📊 Dados Incluídos no Seed

### Condomínio
- **Residencial Jardim** (Fortaleza, CE)

### Espaços Comuns (4)
- Salão de festas (80 pessoas)
- Churrasqueira (20 pessoas)
- Quadra poliesportiva
- Espaço gourmet (30 pessoas)

### Comunicados (5)
1. 🔴 **Manutenção do elevador** (Importante, Manutenção)
2. 📢 **Assembleia geral 15/12** (Avisos)
3. 🎉 **Campanha do agasalho** (Eventos)
4. 🔴 **Festa junina** (Importante, Eventos)
5. 🔧 **Limpeza da caixa d'água** (Manutenção)

### Ocorrências (7)
| Código | Título | Categoria | Status | Morador |
|--------|--------|-----------|--------|---------|
| OCR-2026-001 | Vazamento no banheiro | Manutenção | Em andamento | Ana |
| OCR-2026-002 | Barulho excessivo apto 102 | Barulho | Concluída | Ana |
| OCR-2026-003 | Portão garagem não abre | Manutenção | Em análise | Bruno |
| OCR-2026-004 | Luz do hall queimada | Manutenção | Concluída | Bruno |
| OCR-2026-005 | Pessoa suspeita na garagem | Segurança | Em análise | Carla |
| OCR-2026-006 | Infiltração no teto | Manutenção | Em andamento | Daniel |
| OCR-2026-007 | Barulho de obra domingo | Barulho | Concluída | Elaine |

### Reservas (6)
- Ana: Salão (20/Noite), Churrasqueira (25/Tarde)
- Bruno: Quadra (18/Manhã), Gourmet (28/Noite)
- Carla: Salão (15/Noite)
- Daniel: Churrasqueira (22/Tarde)
- Elaine: Quadra (24/Manhã)

### Encomendas (8)
- **Aguardando (5)**: Ana (2), Bruno (1), Carla (1), Daniel (1)
- **Retiradas (3)**: Ana, Bruno, Carla

### Faturas (6 meses × 5 moradores = 30)
- **Em aberto**: Mês atual + anterior
- **Pagas**: 4 meses anteriores
- Valor: R$ 320,00/mês
- Com código de barras e PIX válidos

### Preferências
- Notificações: Todas ativadas para todos
- Privacidade: Diretório ✅, Autorização rápida ✅, Resumo mensal ❌

---

## 🎯 Cenários de Demonstração

### Como Síndico (Carlos)
1. Acesse o **Painel do Síndico**
2. Veja indicadores: ocorrências abertas, comunicados ativos, reservas, faturas em aberto
3. Publique novo comunicado
4. Atualize status de ocorrências (Em análise → Em andamento → Concluída)
5. Gerencie financeiro

### Como Portaria (João)
1. Acesse o **Painel da Portaria**
2. Veja visitantes aguardando (Ana tem 2, Bruno 1, Carla 1)
3. Valide códigos de acesso (ex: `VIZIN789`, `VIZIN456`)
4. Confirme chegada de visitantes
5. Registre encomendas (PKG789, PKG456, etc.)
6. Confirme retirada de encomendas

### Como Morador (ex: Ana)
1. Veja comunicados (2 não lidos: manutenção elevador, assembleia)
2. Cadastre visitantes (Maria Silva, Pedro Santos)
3. Acompanhe ocorrências próprias (vazamento em andamento, barulho concluída)
4. Faça reservas (salão e churrasqueira já reservados)
5. Retire encomendas (2 aguardando)
6. Pague faturas (2 em aberto: dez/nov 2026)
7. Configure notificações e privacidade

---

## 🔧 Troubleshooting

### Usuários não aparecem no app
- Verifique se o trigger `handle_new_user` está ativo
- Confirme se os IDs dos profiles correspondem aos IDs do Auth
- Execute: `SELECT * FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111';`

### Seed SQL falha com DO $$ blocks
- Os blocos `DO $$` precisam ser executados via `psql` ou `supabase db seed`
- O script Node.js tenta executar mas pode falhar nesses blocos
- Use o Método 2 para seed completo

### RLS bloqueando inserções
- O script usa Service Role Key (ignora RLS)
- Se executar SQL manualmente no Dashboard, use a opção "Run with admin privileges"

---

## 📁 Arquivos Relacionados

| Arquivo | Descrição |
|---------|-----------|
| `supabase/seed.sql` | Seed SQL completo com todos os dados |
| `scripts/setup-demo-users.js` | Script automatizado Node.js |
| `.env.example` | Modelo de variáveis de ambiente |
| `DEMO_SETUP.md` | Este arquivo |

---

## 🔄 Resetar Demonstração

Para limpar e recriar:
```sql
-- No SQL Editor do Supabase (cuidado: apaga tudo do condomínio demo)
DELETE FROM notice_reads WHERE notice_id IN (SELECT id FROM notices WHERE condominium_id = '11111111-1111-1111-1111-111111111111');
DELETE FROM notices WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM visitors WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM occurrences WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM reservations WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM packages WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM invoices WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM notification_prefs WHERE profile_id IN (SELECT id FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111');
DELETE FROM privacy_prefs WHERE profile_id IN (SELECT id FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111');
DELETE FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM spaces WHERE condominium_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM condominiums WHERE slug = 'residencial-jardim';
-- Depois apague os usuários no Auth Dashboard e rode o setup novamente
```