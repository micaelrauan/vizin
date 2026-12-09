# PLANO DE EXECUÇÃO — REESTRUTURAÇÃO FUNCIONAL E TÉCNICA DO VIZIN

> Data: 08/12/2026  
> Base: Documentação de auditoria em docs/auditoria-vizin/ + confirmação no código-fonte  
> Status: Planejamento completo — Início da implementação

---

## Matriz de Permissões e Responsabilidades (proposta aprovada)

| Funcionalidade | Moradora | Portaria | Síndico | Regras de negócio |
|----------------|----------|----------|---------|-------------------|
| Login | ✅ | ✅ | ✅ | Role definido no banco (trigger/autorizado) |
| Visualizar dashboard próprio | ✅ | ✅ | ✅ | Dados reais do Supabase |
| Consultar comunicados | ✅ | ✅ | ✅ | Isolamento por condomínio |
| Marcar comunicado lido | ✅ | ✅ | ✅ | Próprio usuário |
| Publicar comunicado | ❌ | ❌ | ✅ | Apenas síndico |
| Excluir comunicado | ❌ | ❌ | ✅ | Apenas síndico |
| Cadastrar visitante | ✅ | ✅ | ✅ | Vinculado ao próprio condomínio |
| Validar código visitante | ❌ | ✅ | ✅ | Apenas portaria/síndico |
| Marcar visitante chegou | ❌ | ✅ | ✅ | Apenas portaria/síndico |
| Cancelar visitante próprio | ✅ | ✅ | ✅ | Moradora só o próprio |
| Reservar área comum | ✅ | ✅ | ✅ | Sem conflito de data/horário |
| Cancelar reserva própria | ✅ | ✅ | ✅ | Antes do início |
| Cancelar qualquer reserva | ❌ | ❌ | ✅ | Apenas síndico |
| Registrar ocorrência | ✅ | ✅ | ✅ | Status inicial: Em análise |
| Consultar próprias ocorrências | ✅ | ✅ | ✅ | Moradora só as suas |
| Atualizar status ocorrência | ❌ | ⚠️ (apenas nota) | ✅ | Apenas síndico altera status |
| Registrar encomenda | ❌ | ✅ | ✅ | Apenas portaria/síndico |
| Confirmar retirada encomenda | ✅ (própria) | ✅ | ✅ | Moradora vinculada ao destinatário |
| Consultar faturas próprias | ✅ | ❌ | ✅ | Moradora só as suas |
| Registrar pagamento fatura | ❌ | ❌ | ⚠️ (apenas registro administrativo) | Sem validação de gateway; apenas registro manual com auditoria |
| Atualizar dados pessoais | ✅ | ✅ | ✅ | Próprio perfil |
| Alterar role próprio | ❌ | ❌ | ❌ | Apenas procedimento autorizado (não via UI) |
| Preferências de notificação | ✅ | ✅ | ✅ | Próprio usuário |
| Preferências de privacidade | ✅ | ✅ | ✅ | Próprio usuário |

---

## Ordem de Execução

### FASE 2 — Segurança (PRIORITÁRIA)
- [ ] Corrigir autenticação: remover seletor de role do login (não confiável)
- [ ] Corrigir switchRole: não permitir alteração livre de role via UI
- [ ] Corrigir RLS: políticas consistentes com regras de negócio
- [ ] Corrigir isolamento de dados por condomínio
- [ ] Corrigir operações financeiras: payInvoice sem validação externa
- [ ] Corrigir recuperação de senha real (Supabase Auth)

### FASE 3 — Regras de negócio
- [ ] Visitantes: código único, validade, controle entrada/saída, histórico
- [ ] Reservas: disponibilidade, sem conflito, datas válidas
- [ ] Ocorrências: fluxo de estados (Em análise → Em andamento → Concluída)
- [ ] Encomendas: destino apartamento, confirmação retirada autorizada
- [ ] Comunicados: apenas síndico publica/exclui
- [ ] Financeiro: status Em aberto → Vencida → Em processamento → Paga
- [ ] Perfis: bloquear alteração de role via UI

### FASE 4 — Páginas e funcionalidades
- [ ] Dashboard Moradora: dados reais do Supabase
- [ ] Dashboard Portaria: operações rápidas
- [ ] Dashboard Síndico: indicadores reais
- [ ] Todas as páginas: estados carregando/vazio/erro/sucesso

### FASE 5 — Arquitetura
- [ ] Padronizar serviços
- [ ] Remover código morto confirmado (VizinContext, dependências mortas)
- [ ] Melhorar organização

### FASE 6 — Testes
- [ ] Verificação TypeScript
- [ ] ESLint
- [ ] Build de produção
- [ ] Testes de permissões e RLS

### FASE 7 — Documentação
- [ ] RELATORIO-FINAL.md
- [ ] Atualizar documentos de auditoria

---

## Arquivos a serem modificados/criados

### Banco de dados (novas migrations)
- `supabase/migrations/011_campos_ausentes.sql` — Adicionar campos ausentes
- `supabase/migrations/012_rls_corrigido.sql` — Revisar políticas RLS
- `supabase/migrations/013_audit_log.sql` — Tabela de log de auditoria

### Código fonte (modificações)
- `lib/vizin-supabase-context.tsx` — Corrigir login, switchRole, payInvoice, validações
- `lib/services/supabase-service.ts` — Corrigir funções para respeitar regras de negócio
- `components/AuthFlow.tsx` — Remover role do login, corrigir recuperação de senha
- `components/AppShell.tsx` — Corrigir navegação por role, remover role switcher
- `components/pages/*.tsx` — Corrigir todas as páginas

### Limpeza
- Remover `@google/genai`, `firebase-tools` do package.json
- Remover/arquivar `lib/vizin-context.tsx` e `lib/vizin-data.ts`

---
