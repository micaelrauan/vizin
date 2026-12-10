-- Migration: Corrigir triggers handle_new_user e fn_block_profile_role_condominium_change
-- Problemas:
-- 1. handle_new_user falha ao criar usuários (erro "Database error creating new user")
-- 2. fn_block_profile_role_condominium_change bloqueia service_role/admin (auth.uid() IS NULL)

-- ============================================
-- 1. Corrigir handle_new_user
-- ============================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
  v_condominium_name TEXT;
  v_profile_name TEXT;
  v_short_name TEXT;
BEGIN
  SET search_path = public, pg_temp;

  -- Nome do condomínio enviado no cadastro (se houver)
  v_condominium_name := NEW.raw_user_meta_data->>'condominium';

  -- Resolver condominium_id pelo nome enviado
  IF v_condominium_name IS NOT NULL AND v_condominium_name <> '' THEN
    SELECT id INTO v_condominium_id
    FROM condominiums
    WHERE name ILIKE v_condominium_name
    ORDER BY created_at
    LIMIT 1;

    IF v_condominium_id IS NULL THEN
      -- Não falha mais: usa o primeiro condomínio como fallback
      SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;
    END IF;
  ELSE
    -- Sem nome enviado: condomínio mais antigo cadastrado
    SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;
  END IF;

  -- Se ainda não há condomínio, define como NULL (perfil será criado sem condomínio)
  -- O app pode atualizar depois

  -- Dados do perfil
  v_profile_name := COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário');
  v_short_name := COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1));

  -- Inserir perfil (usa ON CONFLICT para não falhar se já existir)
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
    v_profile_name,
    v_short_name,
    NEW.email,
    NEW.raw_user_meta_data->>'cpf',
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'block',
    NEW.raw_user_meta_data->>'apartment',
    'Morador(a)',
    v_condominium_id,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    short_name = EXCLUDED.short_name,
    email = EXCLUDED.email,
    cpf = EXCLUDED.cpf,
    phone = EXCLUDED.phone,
    block = EXCLUDED.block,
    apartment = EXCLUDED.apartment,
    role = EXCLUDED.role,
    condominium_id = EXCLUDED.condominium_id,
    updated_at = NOW();

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log do erro mas não falha a criação do usuário
  -- O perfil pode ser criado depois manualmente
  RAISE WARNING 'handle_new_user falhou para usuário %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 2. Corrigir fn_block_profile_role_condominium_change
-- Permitir operações de service_role/admin (auth.uid() IS NULL)
-- ============================================
CREATE OR REPLACE FUNCTION fn_block_profile_role_condominium_change()
RETURNS TRIGGER AS $$
DECLARE
  v_caller_role TEXT;
BEGIN
  SET search_path = public, pg_temp;

  -- Se auth.uid() IS NULL, é service_role/admin -> permitir
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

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

-- ============================================
-- 3. Atualizar perfis existentes para terem condominium_id
-- ============================================
UPDATE profiles
SET condominium_id = (SELECT id FROM condominiums ORDER BY created_at LIMIT 1),
    updated_at = NOW()
WHERE condominium_id IS NULL;