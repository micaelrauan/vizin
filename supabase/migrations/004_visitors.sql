-- Migration 004: Visitantes e Autorizações de Acesso

-- Tabela: visitors
-- Visitantes autorizados para entrada no condomínio
CREATE TABLE visitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID NOT NULL REFERENCES condominiums(id) ON DELETE CASCADE,
  resident_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  document TEXT NOT NULL,
  visit_date DATE NOT NULL,
  expected_time TIME NOT NULL,
  display_date TEXT,
  status TEXT NOT NULL DEFAULT 'Aguardando' CHECK (status IN ('Aguardando', 'Concluída')),
  access_code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL DEFAULT 'visitor' CHECK (type IN ('visitor', 'delivery')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_visitors_condominium_id ON visitors(condominium_id);
CREATE INDEX idx_visitors_resident_id ON visitors(resident_id);
CREATE INDEX idx_visitors_access_code ON visitors(access_code);
CREATE INDEX idx_visitors_status ON visitors(status);
CREATE INDEX idx_visitors_visit_date ON visitors(visit_date);

CREATE TRIGGER update_visitors_updated_at
  BEFORE UPDATE ON visitors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
