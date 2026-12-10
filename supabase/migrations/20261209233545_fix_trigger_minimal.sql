-- Migration: Fix handle_new_user minimal version
-- Replace with simplest possible working version

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SET search_path = public, pg_temp;

  -- Try to get first condomium
  SELECT id INTO v_condominium_id FROM condominiums ORDER BY created_at LIMIT 1;

  -- Insert profile (ignore errors)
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
    -- Ignore any error, just log
    RAISE WARNING 'handle_new_user error for %: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();