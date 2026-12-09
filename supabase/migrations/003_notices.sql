-- Migration 003: Comunicados

-- Tabela: notices
-- Comunicados publicados pela administração do condomínio
CREATE TABLE notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID NOT NULL REFERENCES condominiums(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Avisos', 'Eventos', 'Manutenção')),
  summary TEXT NOT NULL,
  full_text TEXT NOT NULL,
  important BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela: notice_reads
-- Rastreia quais comunicados foram lidos por cada morador
CREATE TABLE notice_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notice_id UUID NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(notice_id, profile_id)
);

CREATE INDEX idx_notices_condominium_id ON notices(condominium_id);
CREATE INDEX idx_notices_author_id ON notices(author_id);
CREATE INDEX idx_notices_category ON notices(category);
CREATE INDEX idx_notices_important ON notices(important);
CREATE INDEX idx_notices_published_at ON notices(published_at DESC);
CREATE INDEX idx_notice_reads_notice_id ON notice_reads(notice_id);
CREATE INDEX idx_notice_reads_profile_id ON notice_reads(profile_id);

CREATE TRIGGER update_notices_updated_at
  BEFORE UPDATE ON notices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
