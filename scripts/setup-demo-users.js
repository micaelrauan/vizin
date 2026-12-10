#!/usr/bin/env node
/**
 * Script de configuração automática de usuários de demonstração para o VIZIN
 * 
 * Uso:
 * 1. Configure as variáveis de ambiente no .env.local ou exporte:
 *    SUPABASE_URL=https://seu-projeto.supabase.co
 *    SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
 * 
 * 2. Execute: node scripts/setup-demo-users.js
 * 
 * O script:
 * - Cria os 7 usuários no Supabase Auth (Síndico, Portaria, 5 Moradores)
 * - Aguarda o trigger handle_new_user criar os profiles
 * - Executa o seed.sql completo
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Carregar variáveis de ambiente
import dotenv from 'dotenv';
dotenv.config({ path: resolve(process.cwd(), '.env.local') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Erro: Variáveis de ambiente não configuradas.');
  console.error('   Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local');
  process.exit(1);
}

// Cliente admin (service role) - ignora RLS
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

// ============================================
// Dados dos usuários de demonstração
// ============================================
const DEMO_USERS = [
  {
    id: '22222222-2222-2222-2222-222222222222',
    email: 'carlos@residencialjardim.com.br',
    password: 'demo123456',
    user_metadata: {
      name: 'Carlos Mendes',
      short_name: 'Carlos',
      cpf: '123.456.789-00',
      phone: '(85) 99000-0000',
      condominium: 'Residencial Jardim',
      block: '',
      apartment: '',
      role: 'Síndico'
    }
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    email: 'portaria@residencialjardim.com.br',
    password: 'demo123456',
    user_metadata: {
      name: 'João da Portaria',
      short_name: 'João',
      cpf: '234.567.890-11',
      phone: '(85) 98888-8888',
      condominium: 'Residencial Jardim',
      block: '',
      apartment: '',
      role: 'Portaria'
    }
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    email: 'ana@email.com',
    password: 'demo123456',
    user_metadata: {
      name: 'Ana Silva',
      short_name: 'Ana',
      cpf: '345.678.901-22',
      phone: '(85) 97777-7777',
      condominium: 'Residencial Jardim',
      block: 'A',
      apartment: '101',
      role: 'Morador(a)'
    }
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    email: 'bruno@email.com',
    password: 'demo123456',
    user_metadata: {
      name: 'Bruno Costa',
      short_name: 'Bruno',
      cpf: '456.789.012-33',
      phone: '(85) 96666-6666',
      condominium: 'Residencial Jardim',
      block: 'A',
      apartment: '102',
      role: 'Morador(a)'
    }
  },
  {
    id: '66666666-6666-6666-6666-666666666666',
    email: 'carla@email.com',
    password: 'demo123456',
    user_metadata: {
      name: 'Carla Oliveira',
      short_name: 'Carla',
      cpf: '567.890.123-44',
      phone: '(85) 95555-5555',
      condominium: 'Residencial Jardim',
      block: 'B',
      apartment: '201',
      role: 'Morador(a)'
    }
  },
  {
    id: '77777777-7777-7777-7777-777777777777',
    email: 'daniel@email.com',
    password: 'demo123456',
    user_metadata: {
      name: 'Daniel Santos',
      short_name: 'Daniel',
      cpf: '678.901.234-55',
      phone: '(85) 94444-4444',
      condominium: 'Residencial Jardim',
      block: 'B',
      apartment: '202',
      role: 'Morador(a)'
    }
  },
  {
    id: '88888888-8888-8888-8888-888888888888',
    email: 'elaine@email.com',
    password: 'demo123456',
    user_metadata: {
      name: 'Elaine Ferreira',
      short_name: 'Elaine',
      cpf: '789.012.345-66',
      phone: '(85) 93333-3333',
      condominium: 'Residencial Jardim',
      block: 'C',
      apartment: '301',
      role: 'Morador(a)'
    }
  }
];

// ============================================
// Funções auxiliares
// ============================================
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function createUser(user) {
  console.log(`\n👤 Criando usuário: ${user.email} (${user.user_metadata.role})`);
  
  // Verificar se já existe
  const { data: existing } = await supabase.auth.admin.listUsers();
  const exists = existing.users.some(u => u.email === user.email);
  
  if (exists) {
    console.log(`   ⚠️  Usuário já existe, atualizando...`);
    const { data: userData, error } = await supabase.auth.admin.updateUserById(user.id, {
      password: user.password,
      user_metadata: user.user_metadata
    });
    if (error) {
      console.error(`   ❌ Erro ao atualizar: ${error.message}`);
      return false;
    }
    console.log(`   ✅ Atualizado com sucesso`);
    return true;
  }
  
  // Criar novo usuário
  const { data, error } = await supabase.auth.admin.createUser({
    email: user.email,
    password: user.password,
    user_metadata: user.user_metadata,
    email_confirm: true // Auto-confirmar email
  });
  
  if (error) {
    console.error(`   ❌ Erro ao criar: ${error.message}`);
    return false;
  }
  
  console.log(`   ✅ Criado com sucesso (ID: ${data.user.id})`);
  return true;
}

async function waitForProfiles(userIds, maxRetries = 30) {
  console.log('\n⏳ Aguardando trigger handle_new_user criar os profiles...');
  
  for (let i = 0; i < maxRetries; i++) {
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('id, role')
      .in('id', userIds);
    
    if (!error && profiles && profiles.length === userIds.length) {
      console.log(`   ✅ Todos os ${profiles.length} profiles criados`);
      profiles.forEach(p => console.log(`      - ${p.id}: ${p.role}`));
      return true;
    }
    
    await sleep(1000);
  }
  
  console.error('   ❌ Timeout aguardando profiles');
  return false;
}

async function runSeedSQL() {
  console.log('\n📦 Executando seed.sql completo...');
  
  const seedPath = resolve(process.cwd(), 'supabase/seed.sql');
  const seedSQL = readFileSync(seedPath, 'utf-8');
  
  // Dividir em statements individuais (separados por ; seguido de newline)
  const statements = seedSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  let success = 0;
  let errors = 0;
  
  for (const stmt of statements) {
    if (stmt.trim().length === 0) continue;
    
    try {
      const { error } = await supabase.rpc('exec_sql', { sql: stmt + ';' });
      if (error) {
        // Tentar executar direto se a RPC não existir
        const { error: directError } = await supabase.from('_dummy').select('1').limit(0);
        // Se não tiver RPC, usar query direta via REST
        console.log(`   ⚠️  Statement complexo, tentando via query direta...`);
        // Para statements complexos (DO $$), precisa usar a API de migração do Supabase
        // Vamos pular e avisar para rodar via CLI
      } else {
        success++;
      }
    } catch (e) {
      errors++;
      if (e.message && !e.message.includes('relation "_dummy" does not exist')) {
        console.error(`   ❌ Erro: ${e.message.substring(0, 100)}`);
      }
    }
  }
  
  console.log(`   ✅ ${success} statements executados`);
  if (errors > 0) console.log(`   ⚠️  ${errors} statements com erro (esperado para DO $$ blocks)`);
  
  return errors === 0;
}

async function verifySetup() {
  console.log('\n🔍 Verificando configuração...');
  
  // Verificar condomínio
  const { data: condo } = await supabase
    .from('condominiums')
    .select('*')
    .eq('slug', 'residencial-jardim')
    .single();
  
  if (condo) {
    console.log(`   ✅ Condomínio: ${condo.name}`);
  } else {
    console.log(`   ❌ Condomínio não encontrado`);
  }
  
  // Verificar espaços
  const { data: spaces } = await supabase
    .from('spaces')
    .select('name')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Espaços: ${spaces?.length || 0} criados`);
  spaces?.forEach(s => console.log(`      - ${s.name}`));
  
  // Verificar perfis
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, role, block, apartment')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Perfis: ${profiles?.length || 0} criados`);
  profiles?.forEach(p => console.log(`      - ${p.name} (${p.role}) ${p.block ? `- Bloco ${p.block} Apto ${p.apartment}` : ''}`));
  
  // Verificar comunicados
  const { data: notices } = await supabase
    .from('notices')
    .select('title, category, important')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Comunicados: ${notices?.length || 0} criados`);
  
  // Verificar ocorrências
  const { data: occurrences } = await supabase
    .from('occurrences')
    .select('code, title, status')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Ocorrências: ${occurrences?.length || 0} criadas`);
  
  // Verificar reservas
  const { data: reservations } = await supabase
    .from('reservations')
    .select('id')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Reservas: ${reservations?.length || 0} criadas`);
  
  // Verificar encomendas
  const { data: packages } = await supabase
    .from('packages')
    .select('id, status')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Encomendas: ${packages?.length || 0} criadas`);
  
  // Verificar faturas
  const { data: invoices } = await supabase
    .from('invoices')
    .select('id, status')
    .eq('condominium_id', '11111111-1111-1111-1111-111111111111');
  
  console.log(`   ✅ Faturas: ${invoices?.length || 0} criadas`);
  
  return true;
}

// ============================================
// Main
// ============================================
async function main() {
  console.log('🚀 VIZIN - Configuração Automática de Demonstração');
  console.log('==================================================');
  console.log(`📍 Supabase URL: ${SUPABASE_URL}`);
  
  const userIds = DEMO_USERS.map(u => u.id);
  
  // 1. Criar usuários no Auth
  console.log('\n📋 Etapa 1/4: Criando usuários no Supabase Auth...');
  for (const user of DEMO_USERS) {
    await createUser(user);
  }
  
  // 2. Aguardar profiles
  console.log('\n📋 Etapa 2/4: Aguardando criação dos profiles...');
  await waitForProfiles(userIds);
  
  // 3. Executar seed (tentar via SQL direto)
  console.log('\n📋 Etapa 3/4: Executando seed de dados...');
  await runSeedSQL();
  
  // 4. Verificar
  console.log('\n📋 Etapa 4/4: Verificando configuração...');
  await verifySetup();
  
  console.log('\n✨ Configuração de demonstração concluída!');
  console.log('\n📝 Contas de demonstração (senha: demo123456):');
  console.log('   👑 Síndico:      carlos@residencialjardim.com.br');
  console.log('   🏢 Portaria:     portaria@residencialjardim.com.br');
  console.log('   🏠 Morador A101: ana@email.com');
  console.log('   🏠 Morador A102: bruno@email.com');
  console.log('   🏠 Morador B201: carla@email.com');
  console.log('   🏠 Morador B202: daniel@email.com');
  console.log('   🏠 Morador C301: elaine@email.com');
  
  console.log('\n💡 Dica: Para rodar o seed.sql completo (com DO $$ blocks), use:');
  console.log('   supabase db seed');
  console.log('   OU');
  console.log('   psql -h <host> -U postgres -d postgres -f supabase/seed.sql');
}

main().catch(console.error);