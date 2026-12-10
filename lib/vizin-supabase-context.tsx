'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  signIn,
  signUp,
  signOut,
  getProfile,
  getMyCondominium,
  updateProfile,
  updateProfileRole,
  listNotices,
  publishNotice,
  deleteNotice,
  markNoticeRead,
  resetPassword,
  listVisitors,
  addVisitor,
  validateVisitorCode,
  markVisitorArrived,
  cancelVisitor,
  listReservations,
  createReservation,
  cancelReservation,
  listOccurrences,
  addOccurrence,
  updateOccurrence,
  listPackages,
  addPackage,
  confirmPackagePickup,
  listInvoices,
  payInvoice,
  updateInvoiceStatus,
  listSpaces,
  listNotificationPrefs,
  updateNotificationPrefs,
  listPrivacyPrefs,
  updatePrivacyPrefs,
} from '@/lib/services/supabase-service';
import type {
  AppRoute,
  NoticeCategory,
  NoticeItem,
  NotificationPrefs,
  OccurrenceCategory,
  OccurrenceItem,
  OccurrenceStatus,
  PackageItem,
  PrivacyPrefs,
  ReservationItem,
  ResidentUser,
  ShiftOption,
  SpaceId,
  UserRole,
  VisitorItem,
} from '@/lib/vizin-types';

interface VizinSupabaseContextValue {
  hydrated: boolean;
  isAuthenticated: boolean;
  authScreen: 'splash' | 'landing' | 'login' | 'signup';
  setAuthScreen: (screen: 'splash' | 'landing' | 'login' | 'signup') => void;
  activeRoute: AppRoute;
  setActiveRoute: (route: AppRoute) => void;
  user: ResidentUser;
  profileLoaded: boolean;
  notices: NoticeItem[];
  visitors: VisitorItem[];
  reservations: ReservationItem[];
  occurrences: OccurrenceItem[];
  packages: PackageItem[];
  spaces: SpaceId[];
  invoices: any[];
  notificationPrefs: NotificationPrefs;
  privacyPrefs: PrivacyPrefs;
  dataLoading: boolean;
  dataError: string | null;
  authUserId: string | null;
  toastMessage: string | null;
  // Login não aceita role como parâmetro confiável. O role vem do banco de dados.
  login: (email: string, password: string) => Promise<void>;
  signup: (data: any) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  // switchRole restrito: apenas permite voltar para 'Morador(a)' via UI.
  // Para Portaria ou Síndico, requer procedimento administrativo autorizado.
  switchRole: (role: UserRole) => Promise<void>;
  updateUserProfile: (patch: Partial<ResidentUser>) => Promise<void>;
  showToast: (msg: string) => void;
  markNoticeRead: (id: string) => void;
  publishNotice: (payload: any) => void;
  deleteNotice: (id: string) => void;
  addVisitor: (payload: any) => void;
  validateVisitorCode: (code: string) => Promise<{ ok: boolean; visitor?: any; error?: string }>;
  markVisitorArrived: (id: string) => void;
  cancelVisitor: (id: string) => void;
  createReservation: (payload: any) => Promise<{ ok: boolean; error?: string }>;
  cancelReservation: (id: string) => void;
  addOccurrence: (payload: any) => void;
  updateOccurrence: (id: string, payload: any) => void;
  addPackage: (payload: any) => void;
  confirmPackagePickup: (id: string) => void;
  payInvoice: (id: string) => Promise<void>;
  updateInvoiceStatus: (id: string, status: string) => Promise<void>;
  setNotificationPrefs: (prefs: NotificationPrefs) => Promise<void>;
  setPrivacyPrefs: (prefs: PrivacyPrefs) => Promise<void>;
  refetch: () => Promise<void>;
}

const VizinSupabaseContext = createContext<VizinSupabaseContextValue | null>(null);

export function VizinSupabaseProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authScreen, setAuthScreen] = useState<'splash' | 'landing' | 'login' | 'signup'>('splash');
  const [activeRoute, setActiveRoute] = useState<AppRoute>('inicio');

  const defaultUser: ResidentUser = {
    name: '',
    shortName: '',
    email: '',
    cpf: '',
    phone: '',
    condominium: '',
    block: '',
    apartment: '',
    role: 'Morador(a)',
  };

  const [user, setUser] = useState<ResidentUser>(defaultUser);
  const [profileLoaded, setProfileLoaded] = useState(false);
  // id do usuário autenticado (usado para calcular isOwn das reservas)
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  // Estado de carga/erro da carga inicial de dados (evita tela vazia silenciosa)
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [visitors, setVisitors] = useState<VisitorItem[]>([]);
  const [reservations, setReservations] = useState<ReservationItem[]>([]);
  const [occurrences, setOccurrences] = useState<OccurrenceItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [notificationPrefs, setNotificationPrefsState] = useState<NotificationPrefs>({
    avisosUrgentes: true,
    chegadaEncomendas: true,
    lembreteReservas: true,
    vencimentoBoletos: true,
  });
  const [privacyPrefs, setPrivacyPrefsState] = useState<PrivacyPrefs>({
    mostrarNoDiretorio: true,
    autorizacaoRapidaPortaria: true,
    receberResumoMensal: false,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const mapRole = (role: string): UserRole => {
    if (role === 'Síndico') return 'Síndico';
    if (role === 'Portaria') return 'Portaria';
    return 'Morador(a)';
  };

  const mapProfileToUser = (profile: any): ResidentUser => ({
    name: profile.name,
    shortName: profile.short_name || profile.name.split(' ')[0],
    email: profile.email,
    cpf: profile.cpf || '',
    phone: profile.phone || '',
    // Nome do condomínio já vem preenchido por loadProfile (getMyCondominium);
    // aqui só caímos no fallback se essa carga falhar.
    condominium: profile.condominium_name || '',
    block: profile.block || '',
    apartment: profile.apartment || '',
    role: mapRole(profile.role),
  });

  const mapNoticeToItem = (n: any): NoticeItem => ({
    id: n.id,
    title: n.title,
    category: n.category as NoticeCategory,
    dateLabel: n.published_at ? new Date(n.published_at).toLocaleDateString('pt-BR') : '',
    author: n.author_id ? 'Síndico' : 'Administração',
    summary: n.summary,
    fullText: n.full_text,
    important: n.important,
    read: Boolean(n.read),
  });

  const mapVisitorToItem = (v: any): VisitorItem => ({
    id: v.id,
    name: v.name,
    document: v.document,
    visitDate: v.visit_date,
    expectedTime: v.expected_time,
    displayDate: v.display_date || `${v.visit_date} · ${v.expected_time}`,
    status: v.status as 'Aguardando' | 'Concluída',
    code: v.access_code,
    type: v.type as 'visitor' | 'delivery',
    apartment: v.apartment,
  });

  const mapReservationToItem = (r: any): ReservationItem => ({
    id: r.id,
    spaceId: r.space_id as SpaceId,
    spaceName: (r as any).spaces?.name || 'Espaço',
    year: r.year,
    month: r.month,
    day: r.day,
    shift: r.shift as ShiftOption,
    // Nome/apartamento reais dependem do join em profiles que o backend adicionará a listReservations.
    residentName: (r as any).residentName || (r as any).resident_name || r.apartment || `Apto ${r.resident_id}`,
    isOwn: r.resident_id === authUserId,
  });

  const mapOccurrenceToItem = (o: any): OccurrenceItem => ({
    id: o.id,
    code: o.code,
    title: o.title,
    category: o.category as OccurrenceCategory,
    description: o.description,
    dateLabel: new Date(o.created_at).toLocaleDateString('pt-BR'),
    status: o.status as OccurrenceStatus,
    images: o.images || [],
    adminNote: o.admin_note,
  });

  const mapPackageToItem = (p: any): PackageItem => ({
    id: p.id,
    title: p.title,
    carrier: p.carrier,
    recipient: p.recipient,
    apartment: p.apartment,
    arrivalLabel: p.arrival_label || new Date(p.created_at).toLocaleString('pt-BR'),
    status: p.status as 'Aguardando' | 'Retirada',
    pickupCode: p.pickup_code,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const profile = await getProfile(userId);
      if (profile) {
        // Nome real do condomínio vem da tabela condominiums (getMyCondominium);
        // se falhar, mantém o que o profile trouxer como fallback.
        let condominiumName = profile.condominium_name || '';
        try {
          const condo = await getMyCondominium();
          if (condo?.name) condominiumName = condo.name;
        } catch {
          // Mantém o fallback do profile
        }
        setUser(mapProfileToUser({ ...profile, condominium_name: condominiumName }));
        setIsAuthenticated(true);
        setAuthUserId(userId);
      }
    } catch {
      showToast('Não foi possível carregar seu perfil. Verifique sua conexão.');
    } finally {
      setProfileLoaded(true);
    }
  }, [showToast]);

  const loadAllData = useCallback(async (userId: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [noticesRes, visitorsRes, reservationsRes, occurrencesRes, packagesRes, invoicesRes] =
        await Promise.all([
          listNotices(),
          listVisitors(),
          listReservations(),
          listOccurrences(),
          listPackages(),
          listInvoices(),
        ]);

      setNotices(noticesRes.map(mapNoticeToItem));
      setVisitors(visitorsRes.map(mapVisitorToItem));
      setReservations(reservationsRes.map(mapReservationToItem));
      setOccurrences(occurrencesRes.map(mapOccurrenceToItem));
      setPackages(packagesRes.map(mapPackageToItem));
      setInvoices(invoicesRes);
    } catch (err: any) {
      setDataError(err.message || 'Erro ao carregar os dados do condomínio.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const loadPrefs = useCallback(async (userId: string) => {
    try {
      const [notif, priv] = await Promise.all([
        listNotificationPrefs(userId),
        listPrivacyPrefs(userId),
      ]);
      if (notif) setNotificationPrefsState(notif as NotificationPrefs);
      if (priv) setPrivacyPrefsState(priv as PrivacyPrefs);
    } catch {
      // Ignore
    }
  }, []);

  const handleRefetch = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await loadProfile(session.user.id);
      await loadAllData(session.user.id);
      await loadPrefs(session.user.id);
    }
  }, [loadProfile, loadAllData, loadPrefs]);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const supabase = getSupabaseBrowserClient();

      const { data: authListener } = supabase.auth.onAuthStateChange(async (_event: any, session: any) => {
        if (!mounted) return;

        if (_event === 'PASSWORD_RECOVERY') {
          showToast('Link de recuperação de senha recebido. Defina uma nova senha.');
          return;
        }

        if (session?.user) {
          setIsAuthenticated(true);
          setAuthScreen('landing');
          await loadProfile(session.user.id);
          await loadAllData(session.user.id);
          await loadPrefs(session.user.id);
        } else {
          setIsAuthenticated(false);
          setAuthScreen('landing');
          setUser(defaultUser);
          setProfileLoaded(false);
          setNotices([]);
          setVisitors([]);
          setReservations([]);
          setOccurrences([]);
          setPackages([]);
          setInvoices([]);
        }
      });

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setIsAuthenticated(true);
        await loadProfile(session.user.id);
        await loadAllData(session.user.id);
        await loadPrefs(session.user.id);
      }

      if (mounted) setHydrated(true);

      return () => {
        authListener.subscription.unsubscribe();
      };
    };

    init();

    return () => {
      mounted = false;
    };
  }, [loadProfile, loadAllData, loadPrefs, showToast]);

  const handleLogin = useCallback(async (email: string, password: string) => {
    // O role NÃO é passado como parâmetro confiável.
    // O role vem do banco de dados (trigger handle_new_user cria sempre como 'Morador(a)').
    await signIn(email, password);
  }, []);

  const handleSignup = useCallback(async (data: any) => {
    await signUp({
      email: data.email,
      password: data.password,
      name: data.name,
      cpf: data.cpf,
      phone: data.phone,
      condominium: data.condominium,
      block: data.block,
      apartment: data.apartment,
    });
  }, []);

  const handleResetPassword = useCallback(async (email: string) => {
    await resetPassword(email);
  }, [resetPassword]);

  const handleLogout = useCallback(async () => {
    await signOut();
    setUser(defaultUser);
    setIsAuthenticated(false);
    setProfileLoaded(false);
    setNotices([]);
    setVisitors([]);
    setReservations([]);
    setOccurrences([]);
    setPackages([]);
    setInvoices([]);
  }, []);

  const handleSwitchRole = useCallback(async (role: UserRole) => {
    const supabase = getSupabaseBrowserClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    // Regras de negócio:
    // 1. Apenas o próprio usuário pode alterar seu role
    // 2. Apenas 'Morador(a)' pode ser selecionado via UI
    // 3. Para Portaria ou Síndico, requer procedimento administrativo autorizado
    if (role !== 'Morador(a)') {
      showToast('A alteração para Portaria ou Síndico requer procedimento administrativo autorizado.');
      return;
    }

    await updateProfileRole(authUser.id, role, authUser.id);
    setUser((prev) => ({ ...prev, role }));
    showToast(`Modo alterado para ${role}.`);
  }, [showToast]);

  const handleUpdateProfile = useCallback(async (patch: Partial<ResidentUser>) => {
    const supabase = getSupabaseBrowserClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const updated = await updateProfile({
      id: authUser.id,
      name: patch.name,
      short_name: patch.shortName,
      email: patch.email,
      cpf: patch.cpf,
      phone: patch.phone,
      block: patch.block,
      apartment: patch.apartment,
    });
    if (updated) {
      setUser(mapProfileToUser(updated));
    }
  }, []);

  const handleMarkNoticeRead = useCallback((id: string) => {
    setNotices(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
    const supabase = getSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }: { data: { user: any } | null }) => {
      if (data?.user) {
        markNoticeRead(id, data.user.id).catch((err: any) =>
          showToast(err.message || 'Erro ao marcar comunicado como lido.')
        );
      }
    });
  }, []);

  const handlePublishNotice = useCallback((payload: any) => {
    publishNotice(payload).then(() => {
      const supabase = getSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data }: { data: { user: any } | null }) => {
        if (data?.user) {
          listNotices().then(setNotices);
        }
      });
    }).catch((err: any) => showToast(err.message || 'Erro ao publicar comunicado.'));
  }, []);

  const handleDeleteNotice = useCallback((id: string) => {
    deleteNotice(id).then(() => {
      setNotices(prev => prev.filter(n => n.id !== id));
    }).catch((err: any) => showToast(err.message || 'Erro ao excluir comunicado.'));
  }, []);

  const handleAddVisitor = useCallback((payload: any) => {
    addVisitor(payload).then(() => {
      handleRefetch();
    }).catch((err: any) => showToast(err.message || 'Erro ao adicionar visitante.'));
  }, []);

  const handleValidateVisitorCode = useCallback(async (code: string) => {
    try {
      const result = await validateVisitorCode(code);
      if (result.ok) {
        handleRefetch();
      }
      return result;
    } catch {
      return { ok: false, error: 'Erro ao validar código.' };
    }
  }, []);

  const handleMarkVisitorArrived = useCallback((id: string) => {
    markVisitorArrived(id).then(() => {
      setVisitors(prev =>
        prev.map(v => (v.id === id ? { ...v, status: 'Concluída' } : v))
      );
    }).catch((err: any) => showToast(err.message || 'Erro ao marcar visitante como chegado.'));
  }, []);

  const handleCancelVisitor = useCallback((id: string) => {
    cancelVisitor(id).then(() => {
      setVisitors(prev => prev.filter(v => v.id !== id));
    }).catch((err: any) => showToast(err.message || 'Erro ao cancelar visitante.'));
  }, []);

  const handleCreateReservation = useCallback(async (payload: any) => {
    try {
      const result = await createReservation(payload);
      handleRefetch();
      return result;
    } catch {
      return { ok: false, error: 'Erro ao criar reserva.' };
    }
  }, []);

  const handleCancelReservation = useCallback((id: string) => {
    cancelReservation(id).then(() => {
      setReservations(prev => prev.filter(r => r.id !== id));
    }).catch(() => {});
  }, []);

  const handleAddOccurrence = useCallback((payload: any) => {
    addOccurrence(payload).then(() => {
      handleRefetch();
    }).catch((err: any) => showToast(err.message || 'Erro ao adicionar ocorrência.'));
  }, []);

  const handleUpdateOccurrence = useCallback((id: string, payload: any) => {
    updateOccurrence(id, payload).then(() => {
      handleRefetch();
    }).catch((err: any) => showToast(err.message || 'Erro ao atualizar ocorrência.'));
  }, []);

  const handleAddPackage = useCallback((payload: any) => {
    addPackage(payload).then(() => {
      handleRefetch();
    }).catch((err: any) => showToast(err.message || 'Erro ao adicionar encomenda.'));
  }, []);

  const handleConfirmPackagePickup = useCallback((id: string) => {
    confirmPackagePickup(id).then(() => {
      setPackages(prev =>
        prev.map(p => (p.id === id ? { ...p, status: 'Retirada' } : p))
      );
    }).catch((err: any) => showToast(err.message || 'Erro ao confirmar retirada da encomenda.'));
  }, []);

  const handlePayInvoice = useCallback(async (id: string) => {
    // Apenas síndico pode confirmar pagamento. A função payInvoice já valida isso.
    try {
      await payInvoice(id);
      setInvoices(prev =>
        prev.map(inv => (inv.id === id ? { ...inv, status: 'Pago' } : inv))
      );
    } catch (err: any) {
      showToast(err.message || 'Erro ao confirmar pagamento da fatura.');
    }
  }, []);

  const handleUpdateInvoiceStatus = useCallback(async (id: string, status: string) => {
    try {
      await updateInvoiceStatus(id, status as any);
      handleRefetch();
    } catch (err: any) {
      showToast(err.message || 'Erro ao atualizar status da fatura.');
    }
  }, []);

  const handleSetNotificationPrefs = useCallback(async (prefs: NotificationPrefs) => {
    const supabase = getSupabaseBrowserClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;
    await updateNotificationPrefs(authUser.id, {
      avisos_urgentes: prefs.avisosUrgentes,
      chegada_encomendas: prefs.chegadaEncomendas,
      lembrete_reservas: prefs.lembreteReservas,
      vencimento_boletos: prefs.vencimentoBoletos,
    });
    setNotificationPrefsState(prefs);
  }, []);

  const handleSetPrivacyPrefs = useCallback(async (prefs: PrivacyPrefs) => {
    const supabase = getSupabaseBrowserClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;
    await updatePrivacyPrefs(authUser.id, {
      mostrar_no_diretorio: prefs.mostrarNoDiretorio,
      autorizacao_rapida_portaria: prefs.autorizacaoRapidaPortaria,
      receber_resumo_mensal: prefs.receberResumoMensal,
    });
    setPrivacyPrefsState(prefs);
  }, []);

  const value: VizinSupabaseContextValue = {
    hydrated,
    isAuthenticated,
    authScreen,
    setAuthScreen,
    activeRoute,
    setActiveRoute,
    user,
    profileLoaded,
    notices,
    visitors,
    reservations,
    occurrences,
    packages,
    spaces: ['salao', 'churrasqueira', 'quadra', 'gourmet'],
    invoices,
    notificationPrefs,
    privacyPrefs,
    dataLoading,
    dataError,
    authUserId,
    toastMessage,
    login: handleLogin,
    signup: handleSignup,
    resetPassword: handleResetPassword,
    logout: handleLogout,
    switchRole: handleSwitchRole,
    updateUserProfile: handleUpdateProfile,
    showToast,
    markNoticeRead: handleMarkNoticeRead,
    publishNotice: handlePublishNotice,
    deleteNotice: handleDeleteNotice,
    addVisitor: handleAddVisitor,
    validateVisitorCode: handleValidateVisitorCode,
    markVisitorArrived: handleMarkVisitorArrived,
    cancelVisitor: handleCancelVisitor,
    createReservation: handleCreateReservation,
    cancelReservation: handleCancelReservation,
    addOccurrence: handleAddOccurrence,
    updateOccurrence: handleUpdateOccurrence,
    addPackage: handleAddPackage,
    confirmPackagePickup: handleConfirmPackagePickup,
    payInvoice: handlePayInvoice,
    updateInvoiceStatus: handleUpdateInvoiceStatus,
    setNotificationPrefs: handleSetNotificationPrefs,
    setPrivacyPrefs: handleSetPrivacyPrefs,
    refetch: handleRefetch,
  };

  return (
    <VizinSupabaseContext.Provider value={value}>
      {children}
    </VizinSupabaseContext.Provider>
  );
}

export function useVizinSupabase() {
  const ctx = useContext(VizinSupabaseContext);
  if (!ctx) throw new Error('useVizinSupabase must be used within VizinSupabaseProvider');
  return ctx;
}
