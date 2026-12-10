-- Migration: Remover trigger handle_new_user completamente (temporário)
-- Para permitir criação de usuários via admin API

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();