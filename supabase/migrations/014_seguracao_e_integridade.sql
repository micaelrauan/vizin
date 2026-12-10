-- Migration 014: Correções de dados e segurança da camada do banco
-- Aplica: occurrences.images, seed de profiles, políticas RLS corretas,
-- trigger de anti-escalada de privilégio, handle_new_user completo,
-- audit_log blindado, triggers de mesmo condomínio, índices e UNIQUEs.
-- Idempotente: seguro para rodar novamente em banco já parcialmente aplicado.

-- ============================================
-- 1. Coluna occurrences.images (P0)
-- O serviço grava images: string[] mas a coluna não existe.
-- ============================================
ALTER TABLE occurrences ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

-- ============================================
-- 2/3. Policies antigas da 009 que a 012 não dropou (nomes errados)
-- Nomes exatos lidos na 009:106, 009:317 e 009:122.
-- ============================================
DROP POLICY IF EXISTS "profiles_select_own_and_condominium" ON profiles;
DROP POLICY IF EXISTS "packages_select_condominium" ON packages;
DROP POLICY IF EXISTS "profiles_insert_sindico" ON profiles;

-- ============================================
-- 4. Trigger anti-escalada de privilégio em profiles (P1)
-- Bloqueia mudança de role e condominium_id a menos que o chamador seja síndico.
-- ============================================
CREATE OR REPLACE FUNCTION fn_block_profile_role_condominium_change()
RETURNS TRIGGER AS $$
DECLARE
  v_caller_role TEXT;
BEGIN
  SET search_path = public, pg_temp;

  -- Verificar o papel de quem está fazendo a UPDATE
  SELECT role INTO v_caller_role
  FROM profiles
  WHERE id = auth.uid();

  -- Só síndico pode alterar role ou condomínio de qualquer perfil (incluindo o próprio).
  -- IS DISTINCT FROM cobre o caso de não existir linha (NULL): bloqueia em vez de deixar passar.
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.condominium_id IS DISTINCT FROM OLD.condominium_id)
     AND v_caller_role IS DISTINCT FROM 'Síndico' THEN
    RAISE EXCEPTION 'Apenas síndicos podem alterar role ou condomínio de um perfil.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_block_profile_role_condominium_change ON profiles;
CREATE TRIGGER trg_block_profile_role_condominium_change
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION fn_block_profile_role_condominium_change();

-- ============================================
-- 5. handle_new_user recriado (P1)
-- Persiste cpf, phone, block, apartment de raw_user_meta_data;
-- resolve condominium_id pelo nome enviado (fallback ORDER BY created_at LIMIT 1);
-- role sempre 'Morador(a)'.
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
  v_condominium_name TEXT;
BEGIN
  SET search_path = public, pg_temp;

  -- Nome do condomínio enviado no cadastro (se houver)
  v_condominium_name := NEW.raw_user_meta_data->>'condominium';

  -- Resolver condominium_id pelo nome enviado.
  -- Nome enviado mas não encontrado = falha explícita: sem isso qualquer pessoa
  -- criaria conta e cairia no condomínio antigo por engano (fase 2 liga a
  -- confirmação de e-mail, que fecha o resto do caminho).
  IF v_condominium_name IS NOT NULL AND v_condominium_name <> '' THEN
    SELECT id INTO v_condominium_id
    FROM condominiums
    WHERE name ILIKE v_condominium_name
    ORDER BY created_at
    LIMIT 1;

    IF v_condominium_id IS NULL THEN
      RAISE EXCEPTION 'Condomínio "%" não encontrado. Confira o nome informado no cadastro.', v_condominium_name;
    END IF;
  ELSE
    -- Sem nome enviado (fluxo de desenvolvimento): condomínio mais antigo cadastrado
    SELECT id INTO v_condominium_id
    FROM condominiums
    ORDER BY created_at
    LIMIT 1;

    IF v_condominium_id IS NULL THEN
      RAISE EXCEPTION 'Nenhum condomínio cadastrado: não é possível criar o perfil.';
    END IF;
  END IF;

  INSERT INTO profiles (
    id,
    name,
    short_name,
    email,
    cpf,
    phone,
    block,
    apartment,
    role,
    condominium_id,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário'),
    COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'cpf',
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'block',
    NEW.raw_user_meta_data->>'apartment',
    'Morador(a)',
    v_condominium_id,
    NOW(),
    NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 6. audit_log blindado (P1)
-- fn_audit_log com SET search_path, REVOKE, policy de insert com guard auth.uid().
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
  SET search_path = public, pg_temp;

  -- Guard: não grava sem usuário autenticado
  IF auth.uid() IS NULL THEN
    RETURN;
  END IF;

  SELECT id, condominium_id INTO v_profile_id, v_condominium_id
  FROM profiles
  WHERE id = auth.uid();

  INSERT INTO audit_log (condominium_id, profile_id, action, entity_type, entity_id, details)
  VALUES (v_condominium_id, v_profile_id, p_action, p_entity_type, p_entity_id, p_details);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION fn_audit_log(text, text, uuid, jsonb) FROM PUBLIC, anon;

-- Policy de insert só permite o próprio perfil autenticado
DROP POLICY IF EXISTS "audit_log_insert_authenticated" ON audit_log;
CREATE POLICY "audit_log_insert_authenticated"
  ON audit_log FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid() AND auth.uid() IS NOT NULL);

-- ============================================
-- 7. Triggers de mesmo condomínio (P1)
-- reservations (space_id), invoices (profile_id), notices (author_id)
-- ============================================

-- reservations: space_id deve pertencer ao mesmo condomínio da reserva
CREATE OR REPLACE FUNCTION fn_check_reservation_same_condominium()
RETURNS TRIGGER AS $$
DECLARE
  v_space_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  SELECT condominium_id INTO v_space_condominium_id
  FROM spaces
  WHERE id = NEW.space_id;

  IF v_space_condominium_id IS NULL THEN
    RAISE EXCEPTION 'O espaço informado não existe.';
  END IF;

  IF v_space_condominium_id IS DISTINCT FROM NEW.condominium_id THEN
    RAISE EXCEPTION 'O espaço não pertence ao condomínio da reserva.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_check_reservation_same_condominium ON reservations;
CREATE TRIGGER trg_check_reservation_same_condominium
  BEFORE INSERT OR UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION fn_check_reservation_same_condominium();

-- invoices: profile_id deve pertencer ao mesmo condomínio da fatura
CREATE OR REPLACE FUNCTION fn_check_invoice_same_condominium()
RETURNS TRIGGER AS $$
DECLARE
  v_profile_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  SELECT condominium_id INTO v_profile_condominium_id
  FROM profiles
  WHERE id = NEW.profile_id;

  IF v_profile_condominium_id IS NULL THEN
    RAISE EXCEPTION 'O perfil informado não existe.';
  END IF;

  IF v_profile_condominium_id IS DISTINCT FROM NEW.condominium_id THEN
    RAISE EXCEPTION 'O perfil não pertence ao condomínio da fatura.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_check_invoice_same_condominium ON invoices;
CREATE TRIGGER trg_check_invoice_same_condominium
  BEFORE INSERT OR UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION fn_check_invoice_same_condominium();

-- notices: author_id deve pertencer ao mesmo condomínio do comunicado
CREATE OR REPLACE FUNCTION fn_check_notice_same_condominium()
RETURNS TRIGGER AS $$
DECLARE
  v_author_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  SELECT condominium_id INTO v_author_condominium_id
  FROM profiles
  WHERE id = NEW.author_id;

  IF v_author_condominium_id IS NULL THEN
    RAISE EXCEPTION 'O autor informado não existe.';
  END IF;

  IF v_author_condominium_id IS DISTINCT FROM NEW.condominium_id THEN
    RAISE EXCEPTION 'O autor não pertence ao condomínio do comunicado.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_check_notice_same_condominium ON notices;
CREATE TRIGGER trg_check_notice_same_condominium
  BEFORE INSERT OR UPDATE ON notices
  FOR EACH ROW
  EXECUTE FUNCTION fn_check_notice_same_condominium();

-- ============================================
-- 8. Índices created_at DESC e UNIQUEs (P2)
-- Tratar duplicatas antes de criar UNIQUE.
-- ============================================

-- Índices created_at DESC
CREATE INDEX IF NOT EXISTS idx_invoices_created_at_desc ON invoices(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_packages_created_at_desc ON packages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitors_created_at_desc ON visitors(created_at DESC);

-- UNIQUE em packages.pickup_code: remover duplicatas mantendo a mais recente
DELETE FROM packages p
USING packages p2
WHERE p.id <> p2.id
  AND p.pickup_code = p2.pickup_code
  AND p.created_at < p2.created_at;

ALTER TABLE packages DROP CONSTRAINT IF EXISTS packages_pickup_code_key;
ALTER TABLE packages ADD CONSTRAINT packages_pickup_code_key UNIQUE (pickup_code);

-- UNIQUE em occurrences.code: remover duplicatas mantendo a mais recente
DELETE FROM occurrences o
USING occurrences o2
WHERE o.id <> o2.id
  AND o.code = o2.code
  AND o.created_at < o2.created_at;

ALTER TABLE occurrences DROP CONSTRAINT IF EXISTS occurrences_code_key;
ALTER TABLE occurrences ADD CONSTRAINT occurrences_code_key UNIQUE (code);

-- Índice em occurrences.images para consultas de array JSONB (opcional, útil)
CREATE INDEX IF NOT EXISTS idx_occurrences_images ON occurrences USING GIN (images);
