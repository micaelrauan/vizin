-- Migration: Restaurar handle_new_user corrigido e robusto
-- Versão que não falha criação de usuário, com fallback seguro

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
  v_condominium_name TEXT;
  v_profile_name TEXT;
  v_short_name TEXT;
BEGIN
  SET search_path = public, pg_temp;

  -- Tentar obter nome do condomínio do metadata
  v_condominium_name := NEW.raw_user_meta_data->>'condominium';

  -- Resolver condomínio
  IF v_condominium_name IS NOT NULL AND v_condominium_name <> '' THEN
    SELECT id INTO v_condominium_id
    FROM condominiums
    WHERE name ILIKE v_condominium_name
    ORDER BY created_at LIMIT 1;

    -- Se não encontrou pelo nome, usar fallback
    IF v_condominium_id IS NULL THEN
      SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;
    END IF;
  ELSE
    -- Sem nome no metadata: usar primeiro condomínio
    SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;
  END IF;

  -- Dados do perfil
  v_profile_name := COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário');
  v_short_name := COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1));

  -- Inserir perfil (não falha se já existir)
  INSERT INTO profiles (
    id, name, short_name, email, cpf, phone, block, apartment, role, condominium_id, created_at, updated_at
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
    'Moradora',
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
  -- Log do erro mas NÃO falha a criação do usuário
  RAISE WARNING 'handle_new_user falhou para usuário %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

-- Recriar trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();