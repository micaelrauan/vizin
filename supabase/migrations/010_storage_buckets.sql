-- Migration 010: Storage Buckets Configuration
-- Configuração de buckets do Supabase Storage

-- Nota: Buckets são criados via Supabase API ou Dashboard, não via SQL puro.
-- Este documento serve como registro dos buckets necessários:

-- 1. bucket: 'avisos-imagens'
--    Imagens anexadas a comunicados (se aplicável)
--    Acesso: Público (leitura) / Autenticado (escrita)

-- 2. bucket: 'ocorrencias-imagens'
--    Imagens anexadas a ocorrências de manutenção/segurança
--    Acesso: Privado (apenas moradores do condomínio e staff)

-- 3. bucket: 'perfis-avatares'
--    Fotos de perfil dos usuários
--    Acesso: Público (leitura) / Autenticado (escrita do próprio)

-- Configuração sugerida via Supabase Dashboard ou CLI:
-- supabase storage create avisos-imagens --public
-- supabase storage create ocorrencias-imagens --private
-- supabase storage create perfis-avatares --public

-- Políticas RLS para Storage (aplicadas via SQL):

-- Bucket: ocorrencias-imagens
-- Usuários autenticados podem fazer upload de imagens para ocorrências
-- CREATE POLICY "ocorrencias_imagens_upload_authenticated"
--   ON storage.objects FOR INSERT
--   TO authenticated
--   WITH CHECK (bucket_id = 'ocorrencias-imagens');

-- Usuários podem ver imagens de ocorrências do seu condomínio
-- CREATE POLICY "ocorrencias_imagens_select_condominium"
--   ON storage.objects FOR SELECT
--   TO authenticated
--   USING (bucket_id = 'ocorrencias-imagens');

-- Usuários podem deletar suas próprias imagens
-- CREATE POLICY "ocorrencias_imagens_delete_own"
--   ON storage.objects FOR DELETE
--   TO authenticated
--   USING (bucket_id = 'ocorrencias-imagens' AND auth.uid()::text = owner);
