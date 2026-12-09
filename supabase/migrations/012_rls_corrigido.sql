-- Migration 012: Correção das políticas RLS conforme regras de negócio
-- Substitui e complementa as políticas da migration 009
-- Idempotente: usa DROP POLICY IF EXISTS antes de cada CREATE POLICY

-- ============================================
-- Funções auxiliares atualizadas
-- ============================================

-- Obter role do usuário autenticado (já existe, mantida)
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

-- Verificar se o usuário é síndico do condomínio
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

-- Verificar se o usuário é portaria do condomínio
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

-- Verificar se o perfil pertence ao mesmo condomínio do autenticado
CREATE OR REPLACE function is_same_condominium(p_profile_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_cond_id UUID;
  v_auth_cond_id UUID;
BEGIN
  SELECT condominium_id INTO v_cond_id FROM profiles WHERE id = p_profile_id;
  SELECT condominium_id INTO v_auth_cond_id FROM profiles WHERE id = auth.uid();
  RETURN v_cond_id IS NOT NULL AND v_cond_id = v_auth_cond_id;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- Políticas: profiles (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_select_condominium_staff" ON profiles;
CREATE POLICY "profiles_select_condominium_staff"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    (is_auth_sindico() OR is_auth_portaria()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Apenas trigger pode inserir profiles (handle_new_user)
-- Nenhuma política INSERT para profiles via autenticado (apenas trigger)

-- ============================================
-- Políticas: notices (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "notices_select_condominium" ON notices;
CREATE POLICY "notices_select_condominium"
  ON notices FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "notices_insert_sindico" ON notices;
CREATE POLICY "notices_insert_sindico"
  ON notices FOR INSERT
  TO authenticated
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "notices_update_delete_sindico" ON notices;
CREATE POLICY "notices_update_delete_sindico"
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

DROP POLICY IF EXISTS "notices_delete_sindico" ON notices;
CREATE POLICY "notices_delete_sindico"
  ON notices FOR DELETE
  TO authenticated
  USING (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: notice_reads (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "notice_reads_select_own" ON notice_reads;
CREATE POLICY "notice_reads_select_own"
  ON notice_reads FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "notice_reads_insert_own" ON notice_reads;
CREATE POLICY "notice_reads_insert_own"
  ON notice_reads FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

-- ============================================
-- Políticas: visitors (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "visitors_select_condominium" ON visitors;
CREATE POLICY "visitors_select_condominium"
  ON visitors FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "visitors_insert_authenticated" ON visitors;
CREATE POLICY "visitors_insert_authenticated"
  ON visitors FOR INSERT
  TO authenticated
  WITH CHECK (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "visitors_update_staff" ON visitors;
CREATE POLICY "visitors_update_staff"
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

DROP POLICY IF EXISTS "visitors_cancel_own" ON visitors;
CREATE POLICY "visitors_cancel_own"
  ON visitors FOR UPDATE
  TO authenticated
  USING (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  )
  WITH CHECK (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "visitors_delete_staff" ON visitors;
CREATE POLICY "visitors_delete_staff"
  ON visitors FOR DELETE
  TO authenticated
  USING (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

-- ============================================
-- Políticas: reservations (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "reservations_select_condominium" ON reservations;
CREATE POLICY "reservations_select_condominium"
  ON reservations FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "reservations_insert_own" ON reservations;
CREATE POLICY "reservations_insert_own"
  ON reservations FOR INSERT
  TO authenticated
  WITH CHECK (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "reservations_delete_own_or_sindico" ON reservations;
CREATE POLICY "reservations_delete_own_or_sindico"
  ON reservations FOR DELETE
  TO authenticated
  USING (
    resident_id = auth.uid() OR
    (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  );

-- ============================================
-- Políticas: occurrences (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "occurrences_select_condominium" ON occurrences;
CREATE POLICY "occurrences_select_condominium"
  ON occurrences FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "occurrences_insert_authenticated" ON occurrences;
CREATE POLICY "occurrences_insert_authenticated"
  ON occurrences FOR INSERT
  TO authenticated
  WITH CHECK (
    resident_id = auth.uid() AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "occurrences_update_sindico" ON occurrences;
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
-- Políticas: packages (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "packages_select_own_or_staff" ON packages;
CREATE POLICY "packages_select_own_or_staff"
  ON packages FOR SELECT
  TO authenticated
  USING (
    condominium_id = get_auth_profile_condominium_id() AND (
      resident_id = auth.uid() OR
      is_auth_portaria() OR
      is_auth_sindico()
    )
  );

DROP POLICY IF EXISTS "packages_insert_staff" ON packages;
CREATE POLICY "packages_insert_staff"
  ON packages FOR INSERT
  TO authenticated
  WITH CHECK (
    (is_auth_portaria() OR is_auth_sindico()) AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "packages_update_staff_or_owner" ON packages;
CREATE POLICY "packages_update_staff_or_owner"
  ON packages FOR UPDATE
  TO authenticated
  USING (
    condominium_id = get_auth_profile_condominium_id() AND (
      (is_auth_portaria() OR is_auth_sindico()) OR
      resident_id = auth.uid()
    )
  )
  WITH CHECK (
    condominium_id = get_auth_profile_condominium_id() AND (
      (is_auth_portaria() OR is_auth_sindico()) OR
      resident_id = auth.uid()
    )
  );

-- ============================================
-- Políticas: invoices (corrigidas)
-- ============================================

DROP POLICY IF EXISTS "invoices_select_own_or_sindico" ON invoices;
CREATE POLICY "invoices_select_own_or_sindico"
  ON invoices FOR SELECT
  TO authenticated
  USING (
    profile_id = auth.uid() OR
    (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  );

DROP POLICY IF EXISTS "invoices_insert_sindico" ON invoices;
CREATE POLICY "invoices_insert_sindico"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (
    is_auth_sindico() AND
    condominium_id = get_auth_profile_condominium_id()
  );

DROP POLICY IF EXISTS "invoices_update_sindico" ON invoices;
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
-- Políticas: spaces (mantidas, consistentes)
-- ============================================

DROP POLICY IF EXISTS "spaces_select_condominium" ON spaces;
CREATE POLICY "spaces_select_condominium"
  ON spaces FOR SELECT
  TO authenticated
  USING (condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "spaces_insert_sindico" ON spaces;
CREATE POLICY "spaces_insert_sindico"
  ON spaces FOR INSERT
  TO authenticated
  WITH CHECK (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "spaces_update_sindico" ON spaces;
CREATE POLICY "spaces_update_sindico"
  ON spaces FOR UPDATE
  TO authenticated
  USING (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id())
  WITH CHECK (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "spaces_delete_sindico" ON spaces;
CREATE POLICY "spaces_delete_sindico"
  ON spaces FOR DELETE
  TO authenticated
  USING (is_auth_sindico() AND condominium_id = get_auth_profile_condominium_id());

-- ============================================
-- Políticas: condominiums (mantidas)
-- ============================================

DROP POLICY IF EXISTS "condominiums_select_own" ON condominiums;
CREATE POLICY "condominiums_select_own"
  ON condominiums FOR SELECT
  TO authenticated
  USING (id = get_auth_profile_condominium_id());

DROP POLICY IF EXISTS "condominiums_insert_sindico" ON condominiums;
CREATE POLICY "condominiums_insert_sindico"
  ON condominiums FOR INSERT
  TO authenticated
  WITH CHECK (is_auth_sindico());

DROP POLICY IF EXISTS "condominiums_update_sindico" ON condominiums;
CREATE POLICY "condominiums_update_sindico"
  ON condominiums FOR UPDATE
  TO authenticated
  USING (is_auth_sindico() AND id = get_auth_profile_condominium_id())
  WITH CHECK (is_auth_sindico() AND id = get_auth_profile_condominium_id());

-- ============================================
-- Políticas: notification_prefs e privacy_prefs (mantidas, próprias)
-- ============================================

-- notification_prefs
DROP POLICY IF EXISTS "notification_prefs_select_own" ON notification_prefs;
CREATE POLICY "notification_prefs_select_own"
  ON notification_prefs FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "notification_prefs_insert_own" ON notification_prefs;
CREATE POLICY "notification_prefs_insert_own"
  ON notification_prefs FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "notification_prefs_update_own" ON notification_prefs;
CREATE POLICY "notification_prefs_update_own"
  ON notification_prefs FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- privacy_prefs
DROP POLICY IF EXISTS "privacy_prefs_select_own" ON privacy_prefs;
CREATE POLICY "privacy_prefs_select_own"
  ON privacy_prefs FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

DROP POLICY IF EXISTS "privacy_prefs_insert_own" ON privacy_prefs;
CREATE POLICY "privacy_prefs_insert_own"
  ON privacy_prefs FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "privacy_prefs_update_own" ON privacy_prefs;
CREATE POLICY "privacy_prefs_update_own"
  ON privacy_prefs FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());
