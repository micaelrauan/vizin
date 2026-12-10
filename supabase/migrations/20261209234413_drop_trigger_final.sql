-- Migration: Remover trigger handle_new_user (temporariamente desabilitado)
-- Criação de usuários será feita via admin API + perfil manual no backend

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();