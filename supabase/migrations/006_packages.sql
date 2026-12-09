-- Migration 006: Encomendas e Pacotes

-- Tabela: packages
-- Encomendas recebidas na portaria do condomínio
CREATE TABLE packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  condominium_id UUID NOT NULL REFERENCES condominiums(id) ON DELETE CASCADE,
  resident_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  carrier TEXT NOT NULL,
  recipient TEXT NOT NULL,
  apartment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Aguardando' CHECK (status IN ('Aguardando', 'Retirada')),
  pickup_code TEXT NOT NULL,
  arrival_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_packages_condominium_id ON packages(condominium_id);
CREATE INDEX idx_packages_resident_id ON packages(resident_id);
CREATE INDEX idx_packages_status ON packages(status);
CREATE INDEX idx_packages_pickup_code ON packages(pickup_code);
CREATE INDEX idx_packages_apartment ON packages(apartment);

CREATE TRIGGER update_packages_updated_at
  BEFORE UPDATE ON packages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
