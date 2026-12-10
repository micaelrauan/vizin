-- Migration 001: Tabelas base - Condomínios e Perfis
-- Habilita extensões necessárias
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabela: condominiums
-- Armazena informações dos condomínios cadastrados
CREATE TABLE condominiums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  address TEXT,
  phone TEXT,
  email TEXT,
  admin_name TEXT,
  admin_email TEXT,
  admin_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela: profiles
-- Estende auth.users com dados do condomínio e papel de acesso
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  condominium_id UUID REFERENCES condominiums(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  email TEXT NOT NULL,
  cpf TEXT,
  phone TEXT,
  block TEXT,
  apartment TEXT,
  role TEXT NOT NULL DEFAULT 'Morador(a)' CHECK (role IN ('Morador(a)', 'Portaria', 'Síndico')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para otimização de consultas
CREATE INDEX idx_profiles_condominium_id ON profiles(condominium_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_apartment ON profiles(apartment);

-- Trigger para atualizar updated_at automaticamente em profiles
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_condominiums_updated_at
  BEFORE UPDATE ON condominiums
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Trigger: Auto-criar profile quando novo usuário se cadastra no Auth
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, short_name, email, role, condominium_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Novo Usuário'),
    COALESCE(NEW.raw_user_meta_data->>'short_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'Morador(a)',
    (SELECT id FROM condominiums LIMIT 1)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
