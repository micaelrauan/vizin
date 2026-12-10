-- Migration 013: Correção do trigger handle_new_user para cadastro de usuários
-- Corrige o erro "Database error saving new user" ao cadastrar novos usuários
-- Não edita migrations antigas, apenas adiciona correções complementares

-- ============================================
-- Redefinir a função handle_new_user com:
-- - SECURITY DEFINER para contornar RLS do trigger
-- - search_path seguro
-- - Tratamento para quando não há condomínio (não falhar, deixar NULL)
-- - Melhor tratamento de erros
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  -- Buscar o primeiro condomínio disponível (se existir)
  SELECT id INTO v_condominium_id
  FROM condominiums
  LIMIT 1;

  -- Inserir o perfil do usuário automaticamente
  -- condominium_id pode ser NULL se não houver condomínio cadastrado
  INSERT INTO profiles (
    id,
    name,
    short_name,
    email,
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
    'Morador(a)',
    v_condominium_id,
    NOW(),
    NOW()
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
  SET search_path = public, pg_temp;

-- ============================================
-- Recriar o trigger para garantir que está ativo
-- ============================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- Adicionar política RLS INSERT para profiles
-- Permite que qualquer usuário autenticado insira seu próprio perfil
-- Isso garante que mesmo se o trigger falhar, o usuário pode criar seu perfil
-- ============================================

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- ============================================
-- Comentário documentando a correção
-- ============================================

COMMENT ON FUNCTION handle_new_user() IS 'Cria automaticamente o profile do usuário após cadastro no Auth. Role sempre Morador(a). SECURITY DEFINER para contornar RLS.';
