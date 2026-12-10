-- Migration: Criar usuário síndico manualmente (bypass trigger problemático)
-- Remove trigger, cria usuário via admin API (fora desta migration), cria perfil, restaura trigger

-- ============================================
-- 1. Remover trigger problemático temporariamente
-- ============================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- ============================================
-- 2. O usuário será criado via admin API APÓS esta migration rodar
--    (não dá para criar auth.users via SQL migration de forma confiável)
--    Esta migration só prepara o terreno removendo o trigger.
-- ============================================

-- ============================================
-- 3. Função para criar perfil do síndico (será chamada depois via RPC ou admin)
-- ============================================
CREATE OR REPLACE FUNCTION create_sindico_profile(
  p_user_id UUID,
  p_email TEXT,
  p_name TEXT,
  p_condominium_name TEXT DEFAULT 'Condomínio Principal'
)
RETURNS VOID AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  SELECT id INTO v_condominium_id
  FROM condominiums
  WHERE name ILIKE p_condominium_name
  ORDER BY created_at LIMIT 1;

  IF v_condominium_id IS NULL THEN
    RAISE EXCEPTION 'Condomínio "%" não encontrado', p_condominium_name;
  END IF;

  INSERT INTO profiles (
    id, name, short_name, email, role, condominium_id,
    block, apartment, cpf, phone, created_at, updated_at
  )
  VALUES (
    p_user_id,
    p_name,
    split_part(p_email, '@', 1),
    p_email,
    'Síndico',
    v_condominium_id,
    'Bloco A',
    '101',
    '000.000.000-00',
    '(11) 99999-9999',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    short_name = EXCLUDED.short_name,
    email = EXCLUDED.email,
    role = EXCLUDED.role,
    condominium_id = EXCLUDED.condominium_id,
    block = EXCLUDED.block,
    apartment = EXCLUDED.apartment,
    cpf = EXCLUDED.cpf,
    phone = EXCLUDED.phone,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- ============================================
-- 4. Restaurar trigger handle_new_user corrigido (versão mínima que funciona)
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;

  BEGIN
    INSERT INTO profiles (id, name, short_name, email, role, condominium_id, created_at, updated_at)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário'),
      COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1)),
      NEW.email,
      'Morador(a)',
      v_condominium_id,
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user error for %: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();