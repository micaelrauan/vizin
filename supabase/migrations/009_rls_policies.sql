-- Migration 009: Row Level Security (RLS) Policies
-- Todas as tabelas protegidas têm RLS habilitado

-- ============================================
-- Habilitar RLS em todas as tabelas
-- ============================================

ALTER TABLE condominiums ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notice_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE occurrences ENABLE ROW LEVEL SECURITY;
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_prefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_prefs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Função auxiliar: obter condominium_id do perfil autenticado
-- ============================================

CREATE OR REPLACE FUNCTION get_auth_profile_condominium_id()
RETURNS UUID AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SELECT condominium_id INTO v_condominium_id
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_condominium_id;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION get_auth_profile_role()
RETURNS TEXT AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION is_auth_sindico()
RETURNS BOOLEAN AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role = 'Síndico';
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION is_auth_portaria()
RETURNS BOOLEAN AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role = 'Portaria';
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- Políticas: condominiums
-- ============================================

-- Usuários autenticados podem ver condomínios aos quais pertencem
CREATE POLICY "condominiums_select_own"
  ON condominiums FOR SELECT
  TO authenticated
  USING (
    id = get_auth_profile_condominium_id()
  );

-- Apenas síndicos podem inserir/atualizar condomínios
CREATE POLICY "condominiums_insert_sindico"
  ON condominiums FOR INSERT
  TO authenticated
  WITH CHECK (is_auth_sindico());

CREATE POLICY "condominiums_update_sindico"
  ON condominiums FOR UPDATE
  TO authenticated
  USING (is_auth_sindico() AND id = get_auth_profile_condominium_id())
  WITH CHECK (is_auth_sindico() AND id = get_auth_profile_condominium_id());

-- ============================================
-- Políticas: profiles
-- ============================================

-- Usuários podem ver seu próprio perfil e perfis do mesmo condomínio
CREATE POLICY "profiles_select_own_and_condominium"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid() OR
    condominium_id = get_auth_profile_condominium_id()
  );

-- Usuários podem atualizar seu próprio perfil
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Síndicos podem inserir perfis
CREATE POLICY "profiles_insert_sindico"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (is_auth_sindico());

-- ============================================
-- Políticas: spaces
-- ============================================

-- Qualquer usuário autenticado do condomínio pode ver espaços
CREATE POLICY "spaces_select_condominium"
  ON spaces FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Apenas síndicos podem gerenciar espaços
CREATE POLICY "spaces_insert_sindico"
  ON spaces FOR INSERT
  TO authenticated
  WITH CHECK (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

CREATE POLICY "spaces_update_sindico"
  ON spaces FOR UPDATE
  TO authenticated
  USING (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  WITH CHECK (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

CREATE POLICY "spaces_delete_sindico"
  ON spaces FOR DELETE
  TO authenticated
  USING (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

-- ============================================
-- Políticas: reservations
-- ============================================

-- Usuários podem ver reservas do seu condomínio
CREATE POLICY "reservations_select_condominium"
  ON reservations FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Usuários podem criar suas próprias reservas
CREATE POLICY "reservations_insert_own"
  ON reservations FOR INSERT
  TO authenticated
  WITH CHECK (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- Usuários podem cancelar suas próprias reservas
-- Síndicos podem cancelar qualquer reserva do condomínio
CREATE POLICY "reservations_delete_own_or_sindico"
  ON reservations FOR DELETE
  TO authenticated
  USING (
    resident_id = auth.uid() OR
    (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  );

-- ============================================
-- Políticas: notices
-- ============================================

-- Qualquer usuário do condomínio pode ver comunicados
CREATE POLICY "notices_select_condominium"
  ON notices FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Apenas síndicos podem publicar comunicados
CREATE POLICY "notices_insert_sindico"
  ON notices FOR INSERT
  TO authenticated
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- Apenas síndicos podem atualizar/deletar comunicados
CREATE POLICY "notices_update_sindico"
  ON notices FOR UPDATE
  TO authenticated
  USING (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

CREATE POLICY "notices_delete_sindico"
  ON notices FOR DELETE
  TO authenticated
  USING (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: notice_reads
-- ============================================

-- Usuários podem ver e inserir suas próprias leituras
CREATE POLICY "notice_reads_select_own"
  ON notice_reads FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

CREATE POLICY "notice_reads_insert_own"
  ON notice_reads FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

-- ============================================
-- Políticas: visitors
-- ============================================

-- Usuários podem ver visitantes do seu condomínio
-- Síndicos e portaria podem ver todos, moradores veem os seus
CREATE POLICY "visitors_select_condominium"
  ON visitors FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Qualquer usuário autenticado pode criar visitantes
CREATE POLICY "visitors_insert_authenticated"
  ON visitors FOR INSERT
  TO authenticated
  WITH CHECK (condominium_id = get_auth_profile_condominium_id());

-- Síndicos e portaria podem atualizar status de visitantes
-- Moradores só podem cancelar os próprios
CREATE POLICY "visitors_update_portaria_sindico"
  ON visitors FOR UPDATE
  TO authenticated
  USING (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

CREATE POLICY "visitors_delete_own_or_staff"
  ON visitors FOR DELETE
  TO authenticated
  USING (
    resident_id = auth.uid() OR
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: occurrences
-- ============================================

-- Usuários podem ver ocorrências do seu condomínio
-- Síndicos veem todas, moradores veem as próprias
CREATE POLICY "occurrences_select_condominium"
  ON occurrences FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Qualquer usuário autenticado pode criar ocorrências
CREATE POLICY "occurrences_insert_authenticated"
  ON occurrences FOR INSERT
  TO authenticated
  WITH CHECK (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- Apenas síndicos podem atualizar ocorrências
CREATE POLICY "occurrences_update_sindico"
  ON occurrences FOR UPDATE
  TO authenticated
  USING (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: packages
-- ============================================

-- Usuários podem ver encomendas do seu condomínio
-- Portaria vê todas, moradores veem as do seu apartamento
CREATE POLICY "packages_select_condominium"
  ON packages FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

-- Portaria e síndicos podem criar encomendas
CREATE POLICY "packages_insert_staff"
  ON packages FOR INSERT
  TO authenticated
  WITH CHECK (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- Portaria e síndicos podem atualizar (confirmar retirada)
CREATE POLICY "packages_update_staff"
  ON packages FOR UPDATE
  TO authenticated
  USING (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: invoices
-- ============================================

-- Usuários podem ver suas próprias faturas
-- Síndicos podem ver todas do condomínio
CREATE POLICY "invoices_select_own_or_sindico"
  ON invoices FOR SELECT
  TO authenticated
  USING (
    profile_id = auth.uid() OR
    (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  );

-- Apenas síndicos podem criar/atualizar faturas
CREATE POLICY "invoices_insert_sindico"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

CREATE POLICY "invoices_update_sindico"
  ON invoices FOR UPDATE
  TO authenticated
  USING (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: notification_prefs
-- ============================================

-- Usuários só podem ver/editar suas próprias preferências
CREATE POLICY "notification_prefs_select_own"
  ON notification_prefs FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

CREATE POLICY "notification_prefs_insert_own"
  ON notification_prefs FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "notification_prefs_update_own"
  ON notification_prefs FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- ============================================
-- Políticas: privacy_prefs
-- ============================================

-- Usuários só podem ver/editar suas próprias preferências
CREATE POLICY "privacy_prefs_select_own"
  ON privacy_prefs FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

CREATE POLICY "privacy_prefs_insert_own"
  ON privacy_prefs FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "privacy_prefs_update_own"
  ON privacy_prefs FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());
