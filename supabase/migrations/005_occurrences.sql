-- Migration 005: Ocorrências e Solicitações de Manutenção

-- Tabela: occurrences
-- Ocorrências reportadas pelos moradores (barulho, manutenção, segurança)
CREATE TABLE occurrences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID NOT NULL REFERENCES condominiums(id) ON DELETE CASCADE,
  resident_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Barulho', 'Manutenção', 'Segurança')),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Em análise' CHECK (status IN ('Em análise', 'Em andamento', 'Concluída')),
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_occurrences_condominium_id ON occurrences(condominium_id);
CREATE INDEX idx_occurrences_resident_id ON occurrences(resident_id);
CREATE INDEX idx_occurrences_status ON occurrences(status);
CREATE INDEX idx_occurrences_category ON occurrences(category);
CREATE INDEX idx_occurrences_created_at ON occurrences(created_at DESC);

CREATE TRIGGER update_occurrences_updated_at
  BEFORE UPDATE ON occurrences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
