-- Migration 011: Campos ausentes e correções de integridade
-- Adiciona campos necessários para regras de negócio consistentes

-- ============================================
-- Visitantes: adicionar apartment para vínculo com o apartamento do morador
-- ============================================
ALTER TABLE visitors ADD COLUMN IF NOT EXISTS apartment TEXT;
CREATE INDEX IF NOT EXISTS idx_visitors_apartment ON visitors(apartment);

-- ============================================
-- Occurrences: adicionar campo para registro de responsável pela mudança de status
-- ============================================
ALTER TABLE occurrences ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES profiles(id);
ALTER TABLE occurrences ADD COLUMN IF NOT EXISTS updated_at_label TIMESTAMPTZ;

-- ============================================
-- Packages: adicionar resident_id como NOT NULL para vínculo obrigatório com o destinatário
-- ============================================
-- Já existe como nullable; manteremos mas adicionamos nota de validação no serviço

-- ============================================
-- Invoices: adicionar campo para tipo de status mais granular
-- Status: Em aberto | Vencida | Em processamento | Paga | Cancelada
-- ============================================
ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_status_check;
ALTER TABLE invoices ADD CONSTRAINT invoices_status_check
  CHECK (status IN ('Em aberto', 'Vencida', 'Em processamento', 'Paga', 'Cancelada'));

-- Adicionar campo para confirmação de pagamento (gateway externo futuro)
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_confirmed_at TIMESTAMPTZ;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_reference TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS confirmed_by UUID REFERENCES profiles(id);

CREATE INDEX IF NOT EXISTS idx_invoices_payment_confirmed ON invoices(payment_confirmed_at);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

-- ============================================
-- Tabela de log de auditoria (audit_log)
-- Registra operações sensíveis para rastreabilidade
-- ============================================
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID REFERENCES condominiums(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_condominium_id ON audit_log(condominium_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_profile_id ON audit_log(profile_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_type, entity_id);

-- Trigger updated_at para audit_log não é necessário (apenas INSERT)

-- ============================================
-- Função auxiliar para inserir log de auditoria
-- ============================================
CREATE OR REPLACE FUNCTION fn_audit_log(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT '{}'
)
RETURNS VOID AS $$
DECLARE
  v_profile_id UUID;
  v_condominium_id UUID;
BEGIN
  SELECT id, condominium_id INTO v_profile_id, v_condominium_id
  FROM profiles
  WHERE id = auth.uid();

  INSERT INTO audit_log (condominium_id, profile_id, action, entity_type, entity_id, details)
  VALUES (v_condominium_id, v_profile_id, p_action, p_entity_type, p_entity_id, p_details);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Habilitar RLS em audit_log
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Síndico pode ver logs do seu condomínio
CREATE POLICY "audit_log_select_condominium"
  ON audit_log FOR SELECT
  TO authenticated
  USING (
    is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id()
  );

-- Qualquer usuário pode inserir logs (via função)
CREATE POLICY "audit_log_insert_authenticated"
  ON audit_log FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ============================================
-- Atualizar dados do seed: adicionar apartment nos visitantes existentes (se houver)
-- Não destrutivo: apenas garante estrutura
-- ============================================

COMMENT ON TABLE audit_log IS 'Log de auditoria de operações sensíveis do sistema.';
COMMENT ON COLUMN invoices.payment_confirmed_at IS 'Data/hora de confirmação de pagamento (gateway externo futuro).';
COMMENT ON COLUMN invoices.confirmed_by IS 'Perfil que confirmou o pagamento.';
COMMENT ON COLUMN occurrences.updated_by IS 'Perfil que realizou a última atualização de status.';
