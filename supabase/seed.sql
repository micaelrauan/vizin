-- Seed: Dados iniciais para o condomínio VIZIN
-- Este arquivo pode ser executado com: supabase db seed

-- ============================================
-- Condomínio padrão
-- ============================================

INSERT INTO condominiums (id, name, slug, address, phone, email, admin_name, admin_email, admin_phone)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Residencial Jardim',
  'residencial-jardim',
  'Rua das Flores, 123 - Jardim das Acácias, Fortaleza - CE',
  '(85) 3000-0000',
  'sindico@residencialjardim.com.br',
  'Carlos Mendes',
  'carlos@residencialjardim.com.br',
  '(85) 99000-0000'
) ON CONFLICT (slug) DO NOTHING;

-- ============================================
-- Perfis iniciais (os auth.users devem ser criados via Supabase Auth)
-- Nota: Os IDs abaixo correspondem a usuários que precisam ser cadastrados via Auth
-- Os perfis são criados com ID genérico para referência; em produção, o trigger
-- do auth.users criaria automaticamente o profile ao cadastrar um usuário.
-- ============================================

-- Espaços comuns
INSERT INTO spaces (condominium_id, name, capacity, rules)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Salão de festas', 'Até 80 pessoas', 'Som permitido até 22h. Entrega das chaves na portaria.'),
  ('11111111-1111-1111-1111-111111111111', 'Churrasqueira', 'Até 20 pessoas', 'Inclui grelha, freezer e pia de apoio.'),
  ('11111111-1111-1111-1111-111111111111', 'Quadra', 'Poliesportiva', 'Uso obrigatório de tênis adequado ao piso.'),
  ('11111111-1111-1111-1111-111111111111', 'Espaço gourmet', 'Até 30 pessoas', 'Cozinha equipada com cooktop, forno e cervejeira.')
ON CONFLICT DO NOTHING;

-- ============================================
-- Perfis de referência para o seed
-- Os IDs devem corresponder a usuários criados no Supabase Auth
-- (Dashboard > Authentication > Users). O trigger handle_new_user
-- cria o profile automaticamente no cadastro; aqui garantimos que
-- os perfis existam para que notices e invoices não quebrem na FK.
-- Inserido somente se o auth.user correspondente existir.
-- ============================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '22222222-2222-2222-2222-222222222222',
      'Carlos Mendes', 'Carlos', 'carlos@residencialjardim.com.br',
      NULL, NULL, NULL, NULL,
      'Síndico', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
EXCEPTION WHEN OTHERS THEN
  -- ignora se o FK com auth.users falhar
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '33333333-3333-3333-3333-333333333333') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '33333333-3333-3333-3333-333333333333',
      'Morador(a) Exemplo', 'Morador(a)', 'morador@residencialjardim.com.br',
      NULL, NULL, NULL, NULL,
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
EXCEPTION WHEN OTHERS THEN
  -- ignora se o FK com auth.users falhar
END $$;

-- Comunicados iniciais (apenas se o profile autor existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM profiles WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO notices (condominium_id, author_id, title, category, summary, full_text, important)
    VALUES
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Manutenção do elevador — Bloco A',
        'Manutenção',
        'O elevador ficará fora de serviço amanhã, das 8h às 17h. Use as escadas ou o elevador do Bloco B.',
        'Prezados moradores do Bloco A, realizaremos amanhã a manutenção preventiva programada dos cabos de tração e sensores de nivelamento do elevador social. Durante o período das 8h às 17h, o equipamento permanecerá interditado por segurança.',
        true
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Assembleia geral — 12/12',
        'Avisos',
        'Convocação ordinária para aprovação da previsão orçamentária de 2027 e pautas de melhorias.',
        'Ficam convocados todos os condôminos do Residencial Jardim para a Assembleia Geral Ordinária no dia 12/12, às 19h em primeira chamada no Salão de Festas.',
        false
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Campanha do agasalho',
        'Eventos',
        'Pontos de arrecadação disponíveis na portaria principal e no hall de cada bloco.',
        'Nossa campanha comunitária de arrecadação de agasalhos e cobertores segue aberta até o último dia do mês.',
        false
      )
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Faturas iniciais (apenas se o profile existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM profiles WHERE id = '33333333-3333-3333-3333-333333333333') THEN
    INSERT INTO invoices (condominium_id, profile_id, month_label, amount, status, due_date_label, paid_date_label, barcode, pix_code)
    VALUES
      (
        '11111111-1111-1111-1111-111111111111',
        '33333333-3333-3333-3333-333333333333',
        'Dezembro 2026',
        320.00,
        'Em aberto',
        '10/12',
        NULL,
        '23793.38128 60000.000003 00020.304008 1 99200000032000',
        '00020126580014br.gov.bcb.pix0136vizin-residencial-jardim-dez2026@pix.br5204000053039865406320.005802BR5918RESIDENCIAL JARDIM6009FORTALEZA62070503***6304A1B2'
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '33333333-3333-3333-3333-333333333333',
        'Novembro 2026',
        320.00,
        'Pago',
        '10/11',
        '08/11',
        '23793.38128 60000.000003 00020.304008 1 98900000032000',
        '00020126580014br.gov.bcb.pix0136vizin-nov2026'
      )
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- ============================================
-- Instruções para configurar auth:
-- 1. Crie os usuários no Supabase Auth (Dashboard > Authentication > Users)
-- 2. Os IDs dos profiles devem corresponder aos IDs dos usuários do Auth
-- 3. Execute o trigger handle_new_user para criar profiles automaticamente
-- ============================================
