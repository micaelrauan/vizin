-- Migration 015: Corrigir recursão infinita (stack depth limit exceeded) nas políticas RLS de profiles
-- As funções auxiliares usadas em policies de profiles consultam a própria tabela profiles.
-- Sem SECURITY DEFINER, cada consulta dispara as policies de profiles novamente em loop infinito.

CREATE OR REPLACE FUNCTION get_auth_profile_condominium_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_condominium_id UUID;
BEGIN
  SELECT condominium_id INTO v_condominium_id
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_condominium_id;
END;
$$;

CREATE OR REPLACE FUNCTION get_auth_profile_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role;
END;
$$;

CREATE OR REPLACE FUNCTION is_auth_sindico()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role = 'Síndico';
END;
$$;

CREATE OR REPLACE FUNCTION is_auth_portaria()
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role
  FROM profiles
  WHERE id = auth.uid();

  RETURN v_role = 'Portaria';
END;
$$;

CREATE OR REPLACE FUNCTION is_same_condominium(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_cond_id UUID;
  v_auth_cond_id UUID;
BEGIN
  SELECT condominium_id INTO v_cond_id FROM profiles WHERE id = p_profile_id;
  SELECT condominium_id INTO v_auth_cond_id FROM profiles WHERE id = auth.uid();
  RETURN v_cond_id IS NOT NULL AND v_cond_id = v_auth_cond_id;
END;
$$;
