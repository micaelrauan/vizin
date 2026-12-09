-- Migration 008: Preferências de Notificação e Privacidade

-- Tabela: notification_prefs
CREATE TABLE notification_prefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  avisos_urgentes BOOLEAN NOT NULL DEFAULT true,
  chegada_encomendas BOOLEAN NOT NULL DEFAULT true,
  lembrete_reservas BOOLEAN NOT NULL DEFAULT true,
  vencimento_boletos BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id)
);

-- Tabela: privacy_prefs
CREATE TABLE privacy_prefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mostrar_no_diretorio BOOLEAN NOT NULL DEFAULT true,
  autorizacao_rapida_portaria BOOLEAN NOT NULL DEFAULT true,
  receber_resumo_mensal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(profile_id)
);

CREATE INDEX idx_notification_prefs_profile_id ON notification_prefs(profile_id);
CREATE INDEX idx_privacy_prefs_profile_id ON privacy_prefs(profile_id);

CREATE TRIGGER update_notification_prefs_updated_at
  BEFORE UPDATE ON notification_prefs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_privacy_prefs_updated_at
  BEFORE UPDATE ON privacy_prefs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
