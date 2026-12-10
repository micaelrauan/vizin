-- Migration: Alterar role de 'Moradora' para 'Morador(a)'
-- Atualiza CHECK constraint, default value e dados existentes

-- 1. Remover CHECK constraint antiga
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

-- 2. Atualizar default value
ALTER TABLE profiles ALTER COLUMN role SET DEFAULT 'Morador(a)';

-- 3. Atualizar dados existentes
UPDATE profiles SET role = 'Morador(a)' WHERE role = 'Moradora';

-- 4. Adicionar nova CHECK constraint
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
CHECK (role IN ('Morador(a)', 'Portaria', 'Síndico'));