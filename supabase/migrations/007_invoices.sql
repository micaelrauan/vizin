-- Migration 007: Financeiro e Boletos

-- Tabela: invoices
-- Boletos e mensalidades condominiais
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID NOT NULL REFERENCES condominiums(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  month_label TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Em aberto' CHECK (status IN ('Em aberto', 'Pago')),
  due_date_label TEXT NOT NULL,
  paid_date_label TEXT,
  barcode TEXT,
  pix_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id, month_label)
);

CREATE INDEX idx_invoices_condominium_id ON invoices(condominium_id);
CREATE INDEX idx_invoices_profile_id ON invoices(profile_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_month_label ON invoices(month_label);

CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
