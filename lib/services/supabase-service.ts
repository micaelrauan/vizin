'use client';

import { createClient } from '@/lib/supabase/client';

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

// Alfabeto usado nos códigos de acesso (maiúsculas + dígitos).
const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
// Código de violação de UNIQUE no Postgres.
const ERRO_UNICO = '23505';

/**
 * Gera um código de acesso criptograficamente seguro.
 * Ex.: gerarCodigo('VZ-', 8)  ->  VZ-4X9K2P7M
 */
function gerarCodigo(prefixo: string, tamanho: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(tamanho));
  let codigo = prefixo;
  for (let i = 0; i < tamanho; i++) {
    codigo += ALFABETO[bytes[i] % ALFABETO.length];
  }
  return codigo;
}

/**
 * Insere repetindo enquanto houver colisão de UNIQUE (código duplicado).
 * Erros que não sejam de unicidade são lançados imediatamente.
 */
async function tentarInserirComRepeticao(
  operacao: () => any,
  tentativasMaximas = 5
): Promise<{ data: any; error: any }> {
  let ultimoErro: any = null;
  for (let i = 0; i < tentativasMaximas; i++) {
    const resposta = await operacao();
    const { data, error } = resposta;
    if (!error) return { data, error: null };
    ultimoErro = error;
    if (error?.code !== ERRO_UNICO) throw error;
  }
  throw ultimoErro;
}

/**
 * Máscara LGPD para CPF/documento: mostra só os 3 primeiros dígitos.
 * Ex.: 123.456.789-00  ->  123***
 */
function mascararDocumento(documento: string): string {
  if (!documento) return '***';
  return documento.slice(0, 3) + '***';
}

/* ------------------------------------------------------------------ */
/* Auth                                                               */
/* ------------------------------------------------------------------ */

export async function signIn(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUp({
  email,
  password,
  name,
  cpf,
  phone,
  condominium,
  block,
  apartment,
}: {
  email: string;
  password: string;
  name: string;
  cpf?: string;
  phone?: string;
  condominium?: string;
  block?: string;
  apartment?: string;
}) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        short_name: name.split(' ')[0],
        cpf,
        phone,
        condominium,
        block,
        apartment,
        // O role NÃO é definido aqui. O trigger handle_new_user cria sempre como 'Morador(a)'.
        // A alteração de role para Portaria ou Síndico deve ser feita por procedimento administrativo autorizado,
        // não via cadastro público.
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function getProfile(userId: string): Promise<any | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data;
}

/**
 * Retorna o nome do condomínio do usuário autenticado.
 * Usado pelo frontend para exibir o nome real do condomínio.
 */
export async function getMyCondominium(): Promise<{ name: string } | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('condominium_id')
    .eq('id', user.id)
    .maybeSingle();
  if (!profile?.condominium_id) return null;

  const { data: condominium } = await supabase
    .from('condominiums')
    .select('name')
    .eq('id', profile.condominium_id)
    .maybeSingle();
  if (!condominium) return null;

  return { name: condominium.name };
}

type ProfilePatch = {
  name?: string;
  short_name?: string;
  phone?: string;
  block?: string;
  apartment?: string;
  cpf?: string;
  // email é aceito por compatibilidade com o caller, mas NÃO é gravado na
  // tabela profiles: o e-mail de login não pode ser alterado pelo perfil
  // (desincroniza do auth). Use updateProfileEmail para trocar o e-mail.
  email?: string;
};

export async function updateProfile(patch: { id: string } & ProfilePatch) {
  const supabase = createClient();
  const { id, email, ...campos } = patch; // email é intencionalmente ignorado
  const { data, error } = await supabase
    .from('profiles')
    .update(campos)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Altera o e-mail de login do usuário autenticado via Supabase Auth.
 * Mantém profiles.email sincronizado com a conta de auth.
 */
export async function updateProfileEmail(email: string) {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ email });
  if (error) throw error;
}

/**
 * Altera o role de um perfil.
 * Regras de negócio: apenas o próprio usuário pode alterar seu role,
 * e apenas para 'Morador(a)'. Para Portaria ou Síndico, é necessário
 * procedimento administrativo autorizado (não via UI pública).
 */
export async function updateProfileRole(
  profileId: string,
  role: 'Morador(a)' | 'Portaria' | 'Síndico',
  currentUserId: string
) {
  const supabase = createClient();

  // Verificar se o usuário está alterando seu próprio perfil
  if (profileId !== currentUserId) {
    throw new Error('Não é permitido alterar o role de outro usuário.');
  }

  // Apenas permitir alterar para 'Morador(a)' via UI. Para Portaria/Síndico, requer autorização administrativa.
  if (role !== 'Morador(a)') {
    throw new Error(
      'A alteração para Portaria ou Síndico requer procedimento administrativo autorizado.'
    );
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', profileId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function resetPassword(email: string) {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Notices                                                            */
/* ------------------------------------------------------------------ */

export async function listNotices(): Promise<any[]> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('notices')
    .select('*')
    .order('published_at', { ascending: false });
  if (error) throw error;

  const notices = data || [];
  if (!user) {
    return notices.map((n: any) => ({ ...n, read: false }));
  }

  const { data: reads } = await supabase
    .from('notice_reads')
    .select('notice_id')
    .eq('profile_id', user.id);
  const lidas = new Set((reads || []).map((r: any) => r.notice_id));

  return notices.map((n: any) => ({ ...n, read: lidas.has(n.id) }));
}

export async function publishNotice(payload: {
  title: string;
  category: string;
  summary: string;
  fullText: string;
  important?: boolean;
}) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('condominium_id')
    .eq('id', authUser.id)
    .single();

  if (!profile?.condominium_id) {
    throw new Error('Perfil do usuário não encontrado ou sem condomínio.');
  }

  const { data, error } = await supabase
    .from('notices')
    .insert([
      {
        title: payload.title,
        category: payload.category,
        summary: payload.summary,
        full_text: payload.fullText || payload.summary,
        important: payload.important || false,
        condominium_id: profile.condominium_id,
        author_id: authUser.id,
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNotice(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('notices').delete().eq('id', id);
  if (error) throw error;
}

export async function markNoticeRead(noticeId: string, profileId: string) {
  const supabase = createClient();
  const { error } = await supabase.from('notice_reads').insert([
    { notice_id: noticeId, profile_id: profileId },
  ]);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Visitors                                                           */
/* ------------------------------------------------------------------ */

export async function listVisitors(): Promise<any[]> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let ehStaff = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    ehStaff = profile?.role === 'Portaria' || profile?.role === 'Síndico';
  }

  const { data, error } = await supabase
    .from('visitors')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;

  // LGPD: CPF/documento completo só para portaria e síndico.
  return (data || []).map((v: any) => ({
    ...v,
    document: ehStaff ? v.document : mascararDocumento(v.document),
  }));
}

export async function addVisitor(payload: {
  name: string;
  document: string;
  visitDate: string;
  expectedTime: string;
  apartment?: string;
  residentId?: string;
}) {
  const supabase = createClient();

  // Obter o usuário autenticado para vincular ao condomínio e apartamento
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Obter o profile do usuário para pegar o condomínio_id e apartment
  const { data: profile } = await supabase
    .from('profiles')
    .select('condominium_id, apartment, id')
    .eq('id', authUser.id)
    .single();

  if (!profile || !profile.condominium_id) {
    throw new Error('Perfil do usuário não encontrado ou sem condomínio.');
  }

  const accessCode = gerarCodigo('VZ-', 8);
  const condominiumId = profile.condominium_id;

  const { data, error } = await tentarInserirComRepeticao(() =>
    supabase
      .from('visitors')
      .insert([
        {
          name: payload.name,
          document: payload.document,
          visit_date: payload.visitDate,
          expected_time: payload.expectedTime,
          status: 'Aguardando',
          access_code: accessCode,
          type: 'visitor',
          condominium_id: condominiumId,
          resident_id: payload.residentId || authUser.id,
          apartment: payload.apartment || profile.apartment,
        },
      ])
      .select()
      .single()
  );
  if (error) throw error;
  return data;
}

export async function validateVisitorCode(code: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('visitors')
    .select('*')
    .eq('access_code', code.toUpperCase())
    .maybeSingle();

  if (error || !data) {
    return { ok: false, error: 'Código não encontrado.' };
  }

  const visitor = data as any;
  if (visitor.status === 'Concluída') {
    return {
      ok: false,
      visitor,
      error: `O código ${visitor.access_code} (${visitor.name}) já foi utilizado.`,
    };
  }

  const { error: updateError } = await supabase
    .from('visitors')
    .update({ status: 'Concluída' })
    .eq('id', visitor.id);

  if (updateError) throw updateError;

  return { ok: true, visitor: { ...visitor, status: 'Concluída' } };
}

export async function markVisitorArrived(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('visitors')
    .update({ status: 'Concluída' })
    .eq('id', id);
  if (error) throw error;
}

export async function cancelVisitor(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('visitors').delete().eq('id', id);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Reservations                                                       */
/* ------------------------------------------------------------------ */

export async function listReservations(): Promise<any[]> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('reservations')
    .select('*, spaces(*), resident:profiles(name, apartment)')
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (data || []).map((r: any) => {
    const profile = Array.isArray(r.resident) ? r.resident[0] : r.resident;
    return {
      ...r,
      residentName: profile?.name || 'Morador',
      apartment: profile?.apartment,
      isOwn: r.resident_id === (user?.id ?? null),
    };
  });
}

export async function createReservation(payload: {
  spaceId: string;
  year: number;
  month: number;
  day: number;
  shift: string;
  residentId?: string;
}) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Validar que a data não é passada
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(payload.year, payload.month - 1, payload.day);
  selectedDate.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    return { ok: false, error: 'Não é possível reservar para datas passadas.' };
  }

  // Validar que o mês e dia estão dentro de limites razoáveis (não mais que 90 dias no futuro)
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 90);
  if (selectedDate > maxDate) {
    return {
      ok: false,
      error: 'Reservas só podem ser feitas com até 90 dias de antecedência.',
    };
  }

  // Verificar conflito de reserva (mesmo espaço, mesma data, qualquer turno)
  // A constraint UNIQUE(space_id, year, month, day) já impede no banco, mas verificamos aqui para retorno amigável
  const { data: existing } = await supabase
    .from('reservations')
    .select('id, shift')
    .eq('space_id', payload.spaceId)
    .eq('year', payload.year)
    .eq('month', payload.month)
    .eq('day', payload.day)
    .maybeSingle();

  if (existing) {
    return {
      ok: false,
      error: `Este dia já está reservado para este espaço (turno: ${existing.shift}).`,
    };
  }

  // Obter condomínio do usuário
  const { data: profile } = await supabase
    .from('profiles')
    .select('condominium_id')
    .eq('id', authUser.id)
    .single();

  if (!profile || !profile.condominium_id) {
    throw new Error('Perfil do usuário não encontrado ou sem condomínio.');
  }

  const { data, error } = await supabase
    .from('reservations')
    .insert([
      {
        space_id: payload.spaceId,
        resident_id: payload.residentId || authUser.id,
        condominium_id: profile.condominium_id,
        year: payload.year,
        month: payload.month,
        day: payload.day,
        shift: payload.shift,
      },
    ])
    .select()
    .single();
  if (error) throw error;
  return { ok: true, reservation: data };
}

export async function cancelReservation(id: string) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Verificar se o usuário é o proprietário da reserva ou síndico
  const { data: reservation } = await supabase
    .from('reservations')
    .select('resident_id, condominium_id')
    .eq('id', id)
    .single();

  if (!reservation) {
    throw new Error('Reserva não encontrada.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authUser.id)
    .single();

  const isOwner = reservation.resident_id === authUser.id;
  const isSindico = profile?.role === 'Síndico';

  if (!isOwner && !isSindico) {
    throw new Error('Não é permitido cancelar reservas de outros usuários.');
  }

  const { error } = await supabase.from('reservations').delete().eq('id', id);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Occurrences                                                        */
/* ------------------------------------------------------------------ */

export async function listOccurrences(): Promise<any[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('occurrences')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addOccurrence(payload: {
  category: string;
  description: string;
  images: string[];
}) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Obter condomínio do usuário
  const { data: profile } = await supabase
    .from('profiles')
    .select('condominium_id')
    .eq('id', authUser.id)
    .single();

  if (!profile || !profile.condominium_id) {
    throw new Error('Perfil do usuário não encontrado ou sem condomínio.');
  }

  const code = gerarCodigo('#O-', 8);
  const title = payload.description.split(/[.!?]/)[0]?.slice(0, 38) || `Solicitação de ${payload.category}`;
  const condominiumId = profile.condominium_id;
  const { data, error } = await tentarInserirComRepeticao(() =>
    supabase
      .from('occurrences')
      .insert([
        {
          code,
          title,
          category: payload.category,
          description: payload.description,
          status: 'Em análise',
          images: payload.images,
          admin_note: 'Recebido pela administração. Aguardando triagem do síndico.',
          condominium_id: condominiumId,
          resident_id: authUser.id,
        },
      ])
      .select()
      .single()
  );
  if (error) throw error;
  return data;
}

export async function updateOccurrence(
  id: string,
  payload: { status: string; adminNote?: string }
) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Apenas síndico pode atualizar status de ocorrências
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authUser.id)
    .single();

  if (!profile || profile.role !== 'Síndico') {
    throw new Error('Apenas o síndico pode atualizar o status de ocorrências.');
  }

  const { data, error } = await supabase
    .from('occurrences')
    .update({
      status: payload.status,
      admin_note: payload.adminNote ?? null,
      updated_by: authUser.id,
      updated_at_label: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/* ------------------------------------------------------------------ */
/* Packages                                                           */
/* ------------------------------------------------------------------ */

export async function listPackages(): Promise<any[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addPackage(payload: {
  title: string;
  carrier: string;
  recipient: string;
  apartment: string;
  residentId?: string;
}) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Apenas portaria e síndico podem registrar encomendas
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, condominium_id')
    .eq('id', authUser.id)
    .single();

  if (
    !profile ||
    !profile.condominium_id ||
    (profile.role !== 'Portaria' && profile.role !== 'Síndico')
  ) {
    throw new Error('Perfil do usuário não encontrado ou sem condomínio.');
  }

  const prefix = payload.carrier.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
  const pickupCode = `${prefix}-${gerarCodigo('', 8)}`;
  const condominiumId = profile.condominium_id;

  const { data, error } = await tentarInserirComRepeticao(() =>
    supabase
      .from('packages')
      .insert([
        {
          title: payload.title || `Pacote — ${payload.carrier}`,
          carrier: payload.carrier,
          recipient: payload.recipient,
          apartment: payload.apartment,
          status: 'Aguardando',
          pickup_code: pickupCode,
          condominium_id: condominiumId,
          resident_id: payload.residentId || null,
        },
      ])
      .select()
      .single()
  );
  if (error) throw error;
  return data;
}

export async function confirmPackagePickup(id: string) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Verificar se o usuário é o destinatário da encomenda ou staff
  const { data: packageData } = await supabase
    .from('packages')
    .select('resident_id, apartment, condominium_id')
    .eq('id', id)
    .single();

  if (!packageData) {
    throw new Error('Encomenda não encontrada.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authUser.id)
    .single();

  const isOwner = packageData.resident_id === authUser.id;
  const isStaff = profile?.role === 'Portaria' || profile?.role === 'Síndico';

  if (!isOwner && !isStaff) {
    throw new Error('Não é permitido confirmar retirada de encomenda de outro usuário.');
  }

  const { error } = await supabase
    .from('packages')
    .update({ status: 'Retirada' })
    .eq('id', id);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Invoices                                                           */
/* ------------------------------------------------------------------ */

export async function listInvoices(): Promise<any[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * Registra pagamento de fatura.
 * Regras de negócio:
 * - Apenas síndico pode alterar o status de fatura.
 * - Não há validação de gateway externo (preparado para futura integração).
 * - O status é alterado para 'Pago' com registro de quem confirmou e quando.
 */
export async function payInvoice(id: string) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  // Apenas síndico pode confirmar pagamento
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, condominium_id')
    .eq('id', authUser.id)
    .single();

  if (!profile || profile.role !== 'Síndico') {
    throw new Error('Apenas o síndico pode confirmar pagamento de faturas.');
  }

  const paidDateLabel = new Date().toISOString().split('T')[0];
  const { error } = await supabase
    .from('invoices')
    .update({
      status: 'Pago',
      paid_date_label: paidDateLabel,
      payment_confirmed_at: new Date().toISOString(),
      confirmed_by: authUser.id,
    })
    .eq('id', id);
  if (error) throw error;
}

/**
 * Atualiza o status de uma fatura (apenas síndico).
 * Permite marcar como 'Vencida', 'Em processamento', 'Pago', 'Cancelada'.
 */
export async function updateInvoiceStatus(
  id: string,
  status: 'Em aberto' | 'Vencida' | 'Em processamento' | 'Pago' | 'Cancelada'
) {
  const supabase = createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) {
    throw new Error('Usuário não autenticado.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authUser.id)
    .single();

  if (!profile || profile.role !== 'Síndico') {
    throw new Error('Apenas o síndico pode alterar o status de faturas.');
  }

  const updates: any = { status };
  if (status === 'Pago') {
    updates.payment_confirmed_at = new Date().toISOString();
    updates.confirmed_by = authUser.id;
  }

  const { error } = await supabase.from('invoices').update(updates).eq('id', id);
  if (error) throw error;
}

/* ------------------------------------------------------------------ */
/* Spaces                                                             */
/* ------------------------------------------------------------------ */

export async function listSpaces(): Promise<any[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('spaces')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

/* ------------------------------------------------------------------ */
/* Preferences                                                        */
/* ------------------------------------------------------------------ */

export async function listNotificationPrefs(
  profileId: string
): Promise<any | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('notification_prefs')
    .select('*')
    .eq('profile_id', profileId)
    .single();
  return data || null;
}

export async function updateNotificationPrefs(
  profileId: string,
  prefs: { avisos_urgentes?: boolean; chegada_encomendas?: boolean; lembrete_reservas?: boolean; vencimento_boletos?: boolean }
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('notification_prefs')
    .upsert({ profile_id: profileId, ...prefs })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function listPrivacyPrefs(profileId: string): Promise<any | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('privacy_prefs')
    .select('*')
    .eq('profile_id', profileId)
    .single();
  return data || null;
}

export async function updatePrivacyPrefs(
  profileId: string,
  prefs: { mostrar_no_diretorio?: boolean; autorizacao_rapida_portaria?: boolean; receber_resumo_mensal?: boolean }
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('privacy_prefs')
    .upsert({ profile_id: profileId, ...prefs })
    .select()
    .single();
  if (error) throw error;
  return data;
}
