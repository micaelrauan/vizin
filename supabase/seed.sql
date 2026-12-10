-- Seed: Dados iniciais completos para demonstração do VIZIN
-- Este arquivo pode ser executado com: supabase db seed
-- OU via: psql -h <host> -U postgres -d postgres -f supabase/seed.sql

-- ============================================
-- Extensões
-- ============================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- 1. Condomínio padrão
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
) ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  email = EXCLUDED.email,
  admin_name = EXCLUDED.admin_name,
  admin_email = EXCLUDED.admin_email,
  admin_phone = EXCLUDED.admin_phone;

-- ============================================
-- 2. Espaços comuns
-- ============================================
INSERT INTO spaces (condominium_id, name, capacity, rules)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Salão de festas', 'Até 80 pessoas', 'Som permitido até 22h. Entrega das chaves na portaria.'),
  ('11111111-1111-1111-1111-111111111111', 'Churrasqueira', 'Até 20 pessoas', 'Inclui grelha, freezer e pia de apoio.'),
  ('11111111-1111-1111-1111-111111111111', 'Quadra', 'Poliesportiva', 'Uso obrigatório de tênis adequado ao piso.'),
  ('11111111-1111-1111-1111-111111111111', 'Espaço gourmet', 'Até 30 pessoas', 'Cozinha equipada com cooktop, forno e cervejeira.')
ON CONFLICT DO NOTHING;

-- ============================================
-- 3. Perfis de demonstração (IDs fixos para referenciar nos outros dados)
-- NOTA: Estes usuários devem ser criados PRIMEIRO no Supabase Auth
-- Use o script setup-demo-users.js para criá-los automaticamente
-- ============================================

-- Síndico: carlos@residencialjardim.com.br / senha: demo123456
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
      '123.456.789-00', '(85) 99000-0000', NULL, NULL,
      'Síndico', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      phone = EXCLUDED.phone;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Portaria: portaria@residencialjardim.com.br / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '33333333-3333-3333-3333-333333333333') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '33333333-3333-3333-3333-333333333333',
      'João da Portaria', 'João', 'portaria@residencialjardim.com.br',
      '234.567.890-11', '(85) 98888-8888', NULL, NULL,
      'Portaria', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      phone = EXCLUDED.phone;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Morador 1: ana@email.com / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '44444444-4444-4444-4444-444444444444') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '44444444-4444-4444-4444-444444444444',
      'Ana Silva', 'Ana', 'ana@email.com',
      '345.678.901-22', '(85) 97777-7777', 'A', '101',
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      block = EXCLUDED.block,
      apartment = EXCLUDED.apartment;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Morador 2: bruno@email.com / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '55555555-5555-5555-5555-555555555555') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '55555555-5555-5555-5555-555555555555',
      'Bruno Costa', 'Bruno', 'bruno@email.com',
      '456.789.012-33', '(85) 96666-6666', 'A', '102',
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      block = EXCLUDED.block,
      apartment = EXCLUDED.apartment;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Morador 3: carla@email.com / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '66666666-6666-6666-6666-666666666666') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '66666666-6666-6666-6666-666666666666',
      'Carla Oliveira', 'Carla', 'carla@email.com',
      '567.890.123-44', '(85) 95555-5555', 'B', '201',
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      block = EXCLUDED.block,
      apartment = EXCLUDED.apartment;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Morador 4: daniel@email.com / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '77777777-7777-7777-7777-777777777777') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '77777777-7777-7777-7777-777777777777',
      'Daniel Santos', 'Daniel', 'daniel@email.com',
      '678.901.234-55', '(85) 94444-4444', 'B', '202',
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      block = EXCLUDED.block,
      apartment = EXCLUDED.apartment;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- Morador 5: elaine@email.com / senha: demo123456
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = '88888888-8888-8888-8888-888888888888') THEN
    INSERT INTO profiles (
      id, name, short_name, email, cpf, phone, block, apartment,
      role, condominium_id, created_at, updated_at
    )
    VALUES (
      '88888888-8888-8888-8888-888888888888',
      'Elaine Ferreira', 'Elaine', 'elaine@email.com',
      '789.012.345-66', '(85) 93333-3333', 'C', '301',
      'Morador(a)', '11111111-1111-1111-1111-111111111111',
      NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      block = EXCLUDED.block,
      apartment = EXCLUDED.apartment;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

-- ============================================
-- 4. Preferências de notificação (para todos os moradores)
-- ============================================
DO $$
DECLARE
  v_profile_id UUID;
BEGIN
  FOR v_profile_id IN
    SELECT id FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111'
  LOOP
    INSERT INTO notification_prefs (profile_id, avisos_urgentes, chegada_encomendas, lembrete_reservas, vencimento_boletos)
    VALUES (v_profile_id, true, true, true, true)
    ON CONFLICT (profile_id) DO UPDATE SET
      avisos_urgentes = EXCLUDED.avisos_urgentes,
      chegada_encomendas = EXCLUDED.chegada_encomendas,
      lembrete_reservas = EXCLUDED.lembrete_reservas,
      vencimento_boletos = EXCLUDED.vencimento_boletos;
  END LOOP;
END $$;

-- ============================================
-- 5. Preferências de privacidade (para todos os moradores)
-- ============================================
DO $$
DECLARE
  v_profile_id UUID;
BEGIN
  FOR v_profile_id IN
    SELECT id FROM profiles WHERE condominium_id = '11111111-1111-1111-1111-111111111111'
  LOOP
    INSERT INTO privacy_prefs (profile_id, mostrar_no_diretorio, autorizacao_rapida_portaria, receber_resumo_mensal)
    VALUES (v_profile_id, true, true, false)
    ON CONFLICT (profile_id) DO UPDATE SET
      mostrar_no_diretorio = EXCLUDED.mostrar_no_diretorio,
      autorizacao_rapida_portaria = EXCLUDED.autorizacao_rapida_portaria,
      receber_resumo_mensal = EXCLUDED.receber_resumo_mensal;
  END LOOP;
END $$;

-- ============================================
-- 6. Comunicados (do Síndico)
-- ============================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM profiles WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO notices (condominium_id, author_id, title, category, summary, full_text, important, published_at)
    VALUES
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Manutenção do elevador — Bloco A',
        'Manutenção',
        'O elevador ficará fora de serviço amanhã, das 8h às 17h. Use as escadas ou o elevador do Bloco B.',
        'Prezados moradores do Bloco A, realizaremos amanhã a manutenção preventiva programada dos cabos de tração e sensores de nivelamento do elevador social. Durante o período das 8h às 17h, o equipamento permanecerá interditado por segurança. Pedimos desculpas pelo transtorno e contamos com a compreensão de todos.',
        true,
        NOW() - INTERVAL '1 day'
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Assembleia geral — 15/12',
        'Avisos',
        'Convocação ordinária para aprovação da previsão orçamentária de 2027 e pautas de melhorias.',
        'Ficam convocados todos os condôminos do Residencial Jardim para a Assembleia Geral Ordinária no dia 15/12, às 19h em primeira chamada no Salão de Festas. Pauta: 1) Aprovação da previsão orçamentária 2027; 2) Discussão sobre melhorias na área de lazer; 3) Eleição de novo conselho fiscal; 4) Assuntos gerais. A presença de todos é muito importante.',
        false,
        NOW() - INTERVAL '3 days'
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Campanha do agasalho',
        'Eventos',
        'Pontos de arrecadação disponíveis na portaria principal e no hall de cada bloco.',
        'Nossa campanha comunitária de arrecadação de agasalhos e cobertores segue aberta até o último dia do mês. Doe roupas em bom estado - elas farão a diferença para famílias em situação de vulnerabilidade. Caixas de coleta na portaria e nos halls dos blocos A, B e C.',
        false,
        NOW() - INTERVAL '7 days'
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Festa junina do condomínio',
        'Eventos',
        'Dia 24/06 no salão de festas. Traje caipira opcional. Haverá comidas típicas e brincadeiras.',
        'Venha celebrar nossa tradicional festa junina! Teremos quadrilha, comidas típicas (pipoca, pé de moleque, canjica, milho verde), pescaria, correio elegante e muito forró. Tragam a família. Entrada gratuita para moradores.',
        true,
        NOW() - INTERVAL '14 days'
      ),
      (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        'Limpeza da caixa d\'água',
        'Manutenção',
        'Interrupção no fornecimento de água no dia 20/12, das 8h às 14h.',
        'A limpeza e desinfecção semestral da caixa d\'água principal será realizada no dia 20/12. Durante o período, o fornecimento de água ficará suspenso das 8h às 14h. Recomendamos reservar água com antecedência. A normalização ocorrerá gradualmente após a conclusão dos serviços.',
        false,
        NOW() - INTERVAL '20 days'
      )
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Marcar alguns comunicados como lidos por alguns moradores
DO $$
DECLARE
  v_notice_id UUID;
  v_profile_id UUID;
BEGIN
  FOR v_notice_id IN SELECT id FROM notices WHERE condominium_id = '11111111-1111-1111-1111-111111111111' LIMIT 2
  LOOP
    FOR v_profile_id IN SELECT id FROM profiles WHERE role = 'Morador(a)' AND condominium_id = '11111111-1111-1111-1111-111111111111' LIMIT 3
    LOOP
      INSERT INTO notice_reads (notice_id, profile_id, read_at)
      VALUES (v_notice_id, v_profile_id, NOW() - INTERVAL '1 hour')
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- 7. Visitantes (criados por moradores)
-- ============================================
DO $$
DECLARE
  v_space_id UUID;
BEGIN
  -- Visitantes do morador Ana (4444...)
  INSERT INTO visitors (condominium_id, resident_id, name, document, visit_date, expected_time, display_date, status, access_code, type, apartment)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Maria Silva', '123.456.789-00', CURRENT_DATE, '10:00', CURRENT_DATE || ' · 10:00', 'Aguardando', 'VIZIN789', 'visitor', '101'),
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Pedro Santos', '234.567.890-11', CURRENT_DATE + INTERVAL '1 day', '14:30', (CURRENT_DATE + INTERVAL '1 day') || ' · 14:30', 'Aguardando', 'VIZIN456', 'visitor', '101'),
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Entrega iFood', 'N/A', CURRENT_DATE, '12:15', CURRENT_DATE || ' · 12:15', 'Concluída', 'VIZIN123', 'delivery', '101')
  ON CONFLICT DO NOTHING;

  -- Visitantes do morador Bruno (5555...)
  INSERT INTO visitors (condominium_id, resident_id, name, document, visit_date, expected_time, display_date, status, access_code, type, apartment)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Juliana Costa', '345.678.901-22', CURRENT_DATE, '16:00', CURRENT_DATE || ' · 16:00', 'Aguardando', 'VIZIN321', 'visitor', '102'),
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Técnico Ar Condicionado', '456.789.012-33', CURRENT_DATE - INTERVAL '1 day', '09:00', (CURRENT_DATE - INTERVAL '1 day') || ' · 09:00', 'Concluída', 'VIZIN654', 'delivery', '102')
  ON CONFLICT DO NOTHING;

  -- Visitante do morador Carla (6666...)
  INSERT INTO visitors (condominium_id, resident_id, name, document, visit_date, expected_time, display_date, status, access_code, type, apartment)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'Amiga da Carla', '567.890.123-44', CURRENT_DATE + INTERVAL '2 days', '19:00', (CURRENT_DATE + INTERVAL '2 days') || ' · 19:00', 'Aguardando', 'VIZIN987', 'visitor', '201')
  ON CONFLICT DO NOTHING;
END $$;

-- ============================================
-- 8. Ocorrências (criadas por moradores)
-- ============================================
DO $$
BEGIN
  -- Ocorrências da Ana (4444...)
  INSERT INTO occurrences (condominium_id, resident_id, code, title, category, description, status, admin_note, created_at)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'OCR-2026-001', 'Vazamento no banheiro', 'Manutenção', 'Vazamento na tubulação do banheiro da suíte. Água escorrendo pela parede do corredor.', 'Em andamento', 'Enviado encanador para avaliação. Peça solicitada, previsão de reparo em 2 dias.', NOW() - INTERVAL '5 days'),
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'OCR-2026-002', 'Barulho excessivo no apartamento 102', 'Barulho', 'Som alto e batidas nas paredes após as 22h nos últimos 3 dias.', 'Concluída', 'Conversado com o morador do 102. Comprometeu-se a respeitar o horário de silêncio.', NOW() - INTERVAL '10 days')
  ON CONFLICT DO NOTHING;

  -- Ocorrências do Bruno (5555...)
  INSERT INTO occurrences (condominium_id, resident_id, code, title, category, description, status, admin_note, created_at)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'OCR-2026-003', 'Portão da garagem não abre', 'Manutenção', 'Controle remoto não funciona. Preciso sair de carro e o portão não responde.', 'Em análise', 'Aguardando técnico da empresa de portões. Previsão de visita hoje à tarde.', NOW() - INTERVAL '2 days'),
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'OCR-2026-004', 'Luz do hall queimada', 'Manutenção', 'Lâmpada do hall do Bloco A queimada há uma semana.', 'Concluída', 'Lâmpada substituída pela equipe de manutenção.', NOW() - INTERVAL '15 days')
  ON CONFLICT DO NOTHING;

  -- Ocorrência da Carla (6666...)
  INSERT INTO occurrences (condominium_id, resident_id, code, title, category, description, status, admin_note, created_at)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'OCR-2026-005', 'Pessoa suspeita na garagem', 'Segurança', 'Indivíduo desconhecido circulando na garagem às 03h da madrugada. Não morador.', 'Em análise', 'Imagens das câmeras solicitadas. Portaria alertada para reforçar vigilância noturna.', NOW() - INTERVAL '1 day')
  ON CONFLICT DO NOTHING;

  -- Ocorrência do Daniel (7777...)
  INSERT INTO occurrences (condominium_id, resident_id, code, title, category, description, status, admin_note, created_at)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'OCR-2026-006', 'Infiltração no teto da sala', 'Manutenção', 'Mancha de umidade crescendo no teto da sala após as chuvas.', 'Em andamento', 'Impermeabilização da laje agendada para próxima semana.', NOW() - INTERVAL '7 days')
  ON CONFLICT DO NOTHING;

  -- Ocorrência da Elaine (8888...)
  INSERT INTO occurrences (condominium_id, resident_id, code, title, category, description, status, admin_note, created_at)
  VALUES
    ('11111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 'OCR-2026-007', 'Barulho de obra no domingo', 'Barulho', 'Obra no apartamento 302 (Bloco C) fazendo barulho desde as 7h do domingo.', 'Concluída', 'Notificado o morador sobre horários permitidos. Obra interrompida.', NOW() - INTERVAL '12 days')
  ON CONFLICT DO NOTHING;
END $$;

-- ============================================
-- 9. Reservas (criadas por moradores)
-- ============================================
DO $$
DECLARE
  v_salao_id UUID;
  v_churrasqueira_id UUID;
  v_quadra_id UUID;
  v_gourmet_id UUID;
BEGIN
  SELECT id INTO v_salao_id FROM spaces WHERE name = 'Salão de festas' AND condominium_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO v_churrasqueira_id FROM spaces WHERE name = 'Churrasqueira' AND condominium_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO v_quadra_id FROM spaces WHERE name = 'Quadra' AND condominium_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO v_gourmet_id FROM spaces WHERE name = 'Espaço gourmet' AND condominium_id = '11111111-1111-1111-1111-111111111111';

  -- Reservas da Ana (4444...)
  INSERT INTO reservations (condominium_id, space_id, resident_id, year, month, day, shift)
  VALUES
    ('11111111-1111-1111-1111-111111111111', v_salao_id, '44444444-4444-4444-4444-444444444444', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 20, 'Noite'),
    ('11111111-1111-1111-1111-111111111111', v_churrasqueira_id, '44444444-4444-4444-4444-444444444444', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 25, 'Tarde')
  ON CONFLICT DO NOTHING;

  -- Reservas do Bruno (5555...)
  INSERT INTO reservations (condominium_id, space_id, resident_id, year, month, day, shift)
  VALUES
    ('11111111-1111-1111-1111-111111111111', v_quadra_id, '55555555-5555-5555-5555-555555555555', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 18, 'Manhã'),
    ('11111111-1111-1111-1111-111111111111', v_gourmet_id, '55555555-5555-5555-5555-555555555555', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 28, 'Noite')
  ON CONFLICT DO NOTHING;

  -- Reserva da Carla (6666...)
  INSERT INTO reservations (condominium_id, space_id, resident_id, year, month, day, shift)
  VALUES
    ('11111111-1111-1111-1111-111111111111', v_salao_id, '66666666-6666-6666-6666-666666666666', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 15, 'Noite')
  ON CONFLICT DO NOTHING;

  -- Reserva do Daniel (7777...)
  INSERT INTO reservations (condominium_id, space_id, resident_id, year, month, day, shift)
  VALUES
    ('11111111-1111-1111-1111-111111111111', v_churrasqueira_id, '77777777-7777-7777-7777-777777777777', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 22, 'Tarde')
  ON CONFLICT DO NOTHING;

  -- Reserva da Elaine (8888...)
  INSERT INTO reservations (condominium_id, space_id, resident_id, year, month, day, shift)
  VALUES
    ('11111111-1111-1111-1111-111111111111', v_quadra_id, '88888888-8888-8888-8888-888888888888', EXTRACT(YEAR FROM CURRENT_DATE)::int, EXTRACT(MONTH FROM CURRENT_DATE)::int, 24, 'Manhã')
  ON CONFLICT DO NOTHING;
END $$;

-- ============================================
-- 10. Encomendas (registradas pela Portaria)
-- ============================================
DO $$
BEGIN
  INSERT INTO packages (condominium_id, resident_id, title, carrier, recipient, apartment, status, pickup_code, arrival_label)
  VALUES
    -- Aguardando retirada
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Caixa de livros', 'Correios', 'Ana Silva', '101', 'Aguardando', 'PKG789', 'Hoje, 09:30'),
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Encomenda Amazon', 'Amazon Logistics', 'Ana Silva', '101', 'Aguardando', 'PKG456', 'Ontem, 14:15'),
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Medicamentos', 'DHL', 'Bruno Costa', '102', 'Aguardando', 'PKG123', 'Hoje, 10:45'),
    ('11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'Roupas Shein', 'Correios', 'Carla Oliveira', '201', 'Aguardando', 'PKG321', 'Hoje, 11:20'),
    ('11111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'Eletrônicos', 'Jadlog', 'Daniel Santos', '202', 'Aguardando', 'PKG654', 'Ontem, 16:30'),
    -- Retiradas
    ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'Documentos', 'Sedex', 'Ana Silva', '101', 'Retirada', 'PKG987', '2 dias atrás, 08:00'),
    ('11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'Perfume', 'Correios', 'Bruno Costa', '102', 'Retirada', 'PKG654', '3 dias atrás, 15:00'),
    ('11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'Suplementos', 'Jadlog', 'Carla Oliveira', '201', 'Retirada', 'PKG321', '5 dias atrás, 10:30')
  ON CONFLICT DO NOTHING;
END $$;

-- ============================================
-- 11. Faturas / Boletos (gerados pelo Síndico)
-- ============================================
DO $$
DECLARE
  v_profile_id UUID;
  v_month date;
  v_amount DECIMAL := 320.00;
BEGIN
  FOR v_profile_id IN
    SELECT id FROM profiles WHERE role = 'Morador(a)' AND condominium_id = '11111111-1111-1111-1111-111111111111'
  LOOP
    -- Últimos 6 meses
    FOR i IN 0..5 LOOP
      v_month := DATE_TRUNC('month', CURRENT_DATE) - (i || ' months')::interval;
      INSERT INTO invoices (condominium_id, profile_id, month_label, amount, status, due_date_label, paid_date_label, barcode, pix_code)
      VALUES
        (
          '11111111-1111-1111-1111-111111111111',
          v_profile_id,
          TO_CHAR(v_month, 'FMMonth YYYY'),
          v_amount,
          CASE
            WHEN i = 0 THEN 'Em aberto'
            WHEN i = 1 THEN 'Em aberto'
            ELSE 'Pago'
          END,
          TO_CHAR(v_month + INTERVAL '10 days', 'DD/MM'),
          CASE
            WHEN i >= 2 THEN TO_CHAR(v_month + INTERVAL '8 days', 'DD/MM')
            ELSE NULL
          END,
          '23793.38128 60000.000003 00020.304008 1 ' || LPAD((32000 + i)::text, 13, '0'),
          '00020126580014br.gov.bcb.pix0136vizin-' || REPLACE(LOWER(TO_CHAR(v_month, 'MonYYYY')), ' ', '') || '@pix.br'
        )
      ON CONFLICT (profile_id, month_label) DO UPDATE SET
        amount = EXCLUDED.amount,
        status = EXCLUDED.status,
        due_date_label = EXCLUDED.due_date_label,
        paid_date_label = EXCLUDED.paid_date_label;
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- 12. Leitura de comunicados (para demo de "não lidos")
-- ============================================
DO $$
DECLARE
  v_notice_id UUID;
  v_profile_id UUID;
BEGIN
  -- Marcar os 2 primeiros comunicados como lidos pelos 3 primeiros moradores
  FOR v_notice_id IN SELECT id FROM notices WHERE condominium_id = '11111111-1111-1111-1111-111111111111' ORDER BY published_at DESC LIMIT 2
  LOOP
    FOR v_profile_id IN SELECT id FROM profiles WHERE role = 'Morador(a)' AND condominium_id = '11111111-1111-1111-1111-111111111111' ORDER BY name LIMIT 3
    LOOP
      INSERT INTO notice_reads (notice_id, profile_id, read_at)
      VALUES (v_notice_id, v_profile_id, NOW() - INTERVAL '2 hours')
      ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- ============================================
-- FIM DO SEED
-- ============================================
-- Contas de demonstração criadas (senha padrão: demo123456):
-- Síndico:      carlos@residencialjardim.com.br
-- Portaria:     portaria@residencialjardim.com.br
-- Morador A101: ana@email.com
-- Morador A102: bruno@email.com
-- Morador B201: carla@email.com
-- Morador B202: daniel@email.com
-- Morador C301: elaine@email.com