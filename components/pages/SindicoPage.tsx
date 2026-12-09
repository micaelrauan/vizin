'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Trash2, X } from 'lucide-react';
import {
  VizinMaintenanceIcon,
  VizinNoticesIcon,
  VizinOccurrencesIcon,
  VizinReservationsIcon,
  VizinFinanceIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import {
  NoticeCategory,
  OccurrenceItem,
  OccurrenceStatus,
} from '@/lib/vizin-types';
import { PWAInstallButton } from '../PWAInstallButton';

interface SindicoPageProps {
  view: 'inicio' | 'comunicados' | 'ocorrencias';
}

export function SindicoPage({ view }: SindicoPageProps) {
  const {
    user,
    notices,
    occurrences,
    reservations,
    invoices,
    setActiveRoute,
    publishNotice,
    deleteNotice,
    updateOccurrence,
    refetch,
    showToast,
  } = useVizinSupabase();

  const isSindico = user.role === 'Síndico';

  // Notice composer
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('Avisos');
  const [summary, setSummary] = useState('');
  const [fullText, setFullText] = useState('');
  const [important, setImportant] = useState(false);
  const [noticeError, setNoticeError] = useState('');
  const [noticeFilter, setNoticeFilter] = useState<'Todos' | NoticeCategory>(
    'Todos'
  );

  // Occurrence management
  const [occFilter, setOccFilter] = useState<'Todas' | OccurrenceStatus>(
    'Todas'
  );
  const [editingOcc, setEditingOcc] = useState<OccurrenceItem | null>(null);
  const [editStatus, setEditStatus] = useState<OccurrenceStatus>('Em análise');
  const [editNote, setEditNote] = useState('');

  if (!isSindico) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <header>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
            Administração
          </h1>
          <p className="mt-1 text-sm text-[#78847C]">
            Acesso restrito ao síndico.
          </p>
        </header>
        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
          <p className="text-sm text-[#78847C]">
            Seu perfil não tem autorização para acessar o módulo de administração.
          </p>
        </div>
      </div>
    );
  }

  const openOccs = occurrences.filter((o) => o.status !== 'Concluída');
  const inAnalysisCount = occurrences.filter(
    (o) => o.status === 'Em análise'
  ).length;
  const inProgressCount = occurrences.filter(
    (o) => o.status === 'Em andamento'
  ).length;
  const openInvoicesCount = invoices.filter(
    (i) => i.status === 'Em aberto'
  ).length;

  const openOccurrenceEditor = (occ: OccurrenceItem) => {
    setEditingOcc(occ);
    setEditStatus(occ.status);
    setEditNote(occ.adminNote || '');
  };

  const handleSaveOccurrence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOcc) return;
    await updateOccurrence(editingOcc.id, {
      status: editStatus,
      adminNote: editNote,
    });
    setEditingOcc(null);
    refetch();
    showToast('Ocorrência atualizada.');
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setNoticeError('Informe o título e o resumo do comunicado.');
      return;
    }
    setNoticeError('');
    try {
      await publishNotice({
        title,
        category,
        summary,
        fullText: fullText.trim() || summary,
        important,
      });
      setTitle('');
      setSummary('');
      setFullText('');
      setImportant(false);
      refetch();
      showToast('Comunicado publicado.');
    } catch {
      setNoticeError('Erro ao publicar comunicado. Tente novamente.');
    }
  };

  const occurrenceEditModal = (
    <AnimatePresence>
      {editingOcc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setEditingOcc(null)}
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 border border-[#E5EBE6] shadow-xl max-h-[88dvh] overflow-y-auto"
          >
            <div
              aria-hidden="true"
              className="w-10 h-1 rounded-full bg-[#E5EBE6] mx-auto mb-3 sm:hidden"
            />
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="min-w-0">
                <p className="text-xs text-[#78847C] font-mono-tabular">
                  {editingOcc.code} · {editingOcc.category} ·{' '}
                  {editingOcc.dateLabel}
                </p>
                <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[#202923]">
                  {editingOcc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingOcc(null)}
                aria-label="Fechar"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#202923]/85 bg-[#F7F9F7] border border-[#E5EBE6] rounded-xl p-3.5 leading-relaxed">
              {editingOcc.description}
            </p>

            <form onSubmit={handleSaveOccurrence} className="mt-4 space-y-4">
              <div>
                <span className="block text-sm font-semibold text-[#202923] mb-2">
                  Atualizar status
                </span>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {(
                    [
                      'Em análise',
                      'Em andamento',
                      'Concluída',
                    ] as OccurrenceStatus[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditStatus(st)}
                      className={`min-h-[42px] sm:min-h-[40px] px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        editStatus === st
                          ? 'bg-[#174D3A] text-white'
                          : 'bg-[#F7F9F7] border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-occ-note"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Parecer da administração
                </label>
                <textarea
                  id="admin-occ-note"
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Informe as providências tomadas para o morador acompanhar..."
                  className="w-full p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setEditingOcc(null)}
                  className="w-full sm:flex-1 h-11 rounded-xl border border-[#E5EBE6] text-sm font-semibold text-[#202923] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full sm:flex-1 h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold cursor-pointer"
                >
                  Salvar atualização
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (view === 'inicio') {
    return (
      <div className="space-y-5 sm:space-y-7">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#35A879] text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
              S
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight truncate">
                Painel do Síndico
              </h1>
              <p className="text-sm text-[#78847C] truncate">
                Carlos Mendes · {user.condominium}
              </p>
            </div>
          </div>
          <PWAInstallButton variant="compact" />
        </header>

        {/* Hero + Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <section className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#174D3A] p-5 sm:p-8 text-white flex flex-col justify-between">
            <div
              aria-hidden="true"
              className="absolute -right-10 -bottom-12 w-56 h-56 rounded-full bg-[#103629]/80 pointer-events-none"
            />
            <div className="relative z-10 max-w-md">
              <h2 className="font-display text-xl sm:text-[26px] font-extrabold leading-snug text-balance">
                Administração transparente.
              </h2>
              <p className="mt-1.5 sm:mt-2 text-sm text-white/85 leading-relaxed">
                Publique avisos oficiais, acompanhe ocorrências dos blocos e gerencie as áreas comuns do condomínio.
              </p>
            </div>

            <div className="relative z-10 mt-5 sm:mt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveRoute('sindico-comunicados')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#174D3A] hover:bg-[#E8F3EC] font-semibold text-sm transition-colors cursor-pointer"
              >
                Publicar comunicado
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('sindico-ocorrencias')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Tratar ocorrências
              </button>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-[#E5EBE6] p-4 sm:p-6 flex flex-col justify-between">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#202923] mb-3.5 sm:mb-4">
              Indicadores operacionais
            </h2>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveRoute('sindico-ocorrencias')}
                className="rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 p-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="block font-display font-mono-tabular text-2xl font-extrabold text-[#174D3A]">
                  {inAnalysisCount + inProgressCount}
                </span>
                <span className="mt-1 block text-xs text-[#202923]/80">
                  Ocorrências abertas
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRoute('sindico-comunicados')}
                className="rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 p-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="block font-display font-mono-tabular text-2xl font-extrabold text-[#174D3A]">
                  {notices.length}
                </span>
                <span className="mt-1 block text-xs text-[#202923]/80">
                  Comunicados ativos
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRoute('reservas')}
                className="rounded-2xl bg-[#F7F9F7] hover:bg-[#E8F3EC]/50 border border-[#E5EBE6] p-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="block font-display font-mono-tabular text-2xl font-extrabold text-[#174D3A]">
                  {reservations.length}
                </span>
                <span className="mt-1 block text-xs text-[#78847C]">
                  Reservas no mês
                </span>
              </button>

              <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-3.5 text-left">
                <span className="block font-display font-mono-tabular text-2xl font-extrabold text-[#174D3A]">
                  {openInvoicesCount}
                </span>
                <span className="mt-1 block text-xs text-[#78847C]">
                  Faturas em aberto
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Quick Actions */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveRoute('sindico-comunicados')}
            className="bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
              <VizinNoticesIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm text-[#202923]">
                Novo comunicado
              </p>
              <p className="text-xs text-[#78847C] truncate">
                Enviar aviso aos moradores
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveRoute('sindico-ocorrencias')}
            className="bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
              <VizinOccurrencesIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm text-[#202923]">
                Atualizar ocorrências
              </p>
              <p className="text-xs text-[#78847C] truncate">
                Responder e alterar status
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveRoute('reservas')}
            className="bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
              <VizinReservationsIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm text-[#202923]">
                Agenda de espaços
              </p>
              <p className="text-xs text-[#78847C] truncate">
                Salão, churrasqueira e quadra
              </p>
            </div>
          </button>
        </section>

        {/* Open Occurrences Queue */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#202923] min-w-0">
              Ocorrências aguardando providência
            </h2>
            <button
              type="button"
              onClick={() => setActiveRoute('sindico-ocorrencias')}
              className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 shrink-0 whitespace-nowrap cursor-pointer"
            >
              Ver todas
            </button>
          </div>

          {openOccs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 text-center text-sm text-[#78847C]">
              Todas as ocorrências foram concluídas.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {openOccs.map((occ) => (
                <div
                  key={occ.id}
                  className="bg-white rounded-2xl border border-[#E5EBE6] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                      {occ.status === 'Em andamento' ? (
                        <Clock className="w-5 h-5" />
                      ) : (
                        <VizinMaintenanceIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#202923] truncate">
                        {occ.title}
                      </p>
                      <p className="text-xs text-[#78847C] font-mono-tabular truncate">
                        {occ.code} · {occ.category} · {occ.status}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openOccurrenceEditor(occ)}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-4 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Atualizar
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {occurrenceEditModal}
      </div>
    );
  }

  if (view === 'comunicados') {
    const visibleNotices = notices.filter((n) =>
      noticeFilter === 'Todos' ? true : n.category === noticeFilter
    );

    return (
      <div className="space-y-5 sm:space-y-6">
        <header>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
            Administração — Comunicados
          </h1>
          <p className="mt-1 text-sm text-[#78847C]">
            Publique avisos oficiais diretamente no painel de todos os moradores.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Publish Form */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#202923] mb-4">
              Publicar comunicado
            </h2>

            <form onSubmit={handlePublishNotice} className="space-y-4">
              <div>
                <span className="block text-sm font-semibold text-[#202923] mb-2">
                  Categoria
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['Avisos', 'Eventos', 'Manutenção'] as NoticeCategory[]).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                          category === cat
                            ? 'bg-[#174D3A] text-white'
                            : 'bg-[#F7F9F7] border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="notice-title"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Título
                </label>
                <input
                  id="notice-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Limpeza programada da caixa d'água"
                  className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="notice-summary"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Resumo
                </label>
                <textarea
                  id="notice-summary"
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Breve descrição exibida na lista de comunicados..."
                  className="w-full p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="notice-full"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Texto completo (opcional)
                </label>
                <textarea
                  id="notice-full"
                  rows={3}
                  value={fullText}
                  onChange={(e) => setFullText(e.target.value)}
                  placeholder="Orientações detalhadas para os moradores..."
                  className="w-full p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
                />
              </div>

              <label className="min-h-[44px] flex items-center gap-2.5 text-sm text-[#202923] cursor-pointer">
                <input
                  type="checkbox"
                  checked={important}
                  onChange={(e) => setImportant(e.target.checked)}
                  className="w-4 h-4 accent-[#174D3A] rounded shrink-0"
                />
                <span>Destacar como comunicado importante</span>
              </label>

              {noticeError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {noticeError}
                </p>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer"
              >
                Publicar comunicado
              </button>
            </form>
          </section>

          {/* Published Notices */}
          <section className="lg:col-span-7 space-y-4">
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(['Todos', 'Avisos', 'Eventos', 'Manutenção'] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNoticeFilter(t)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      noticeFilter === t
                        ? 'bg-[#174D3A] text-white'
                        : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>

            <div className="space-y-3">
              {visibleNotices.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                    n.important
                      ? 'bg-[#E8F3EC] border-[#35A879]/50'
                      : 'bg-white border-[#E5EBE6]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[#78847C]">
                        {n.category} · {n.dateLabel}
                      </span>
                      {n.important && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FDECEC] text-[#B42318] text-[11px] font-bold">
                          Importante
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-semibold text-[15px] text-[#202923]">
                      {n.title}
                    </p>
                    <p className="mt-1 text-xs text-[#78847C] leading-relaxed">
                      {n.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      deleteNotice(n.id);
                      refetch();
                    }}
                    aria-label={`Remover comunicado ${n.title}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // view === 'ocorrencias'
  const filteredOccs = occurrences.filter((o) =>
    occFilter === 'Todas' ? true : o.status === occFilter
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Administração — Ocorrências
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Acompanhe solicitações dos moradores, atualize o status e registre o parecer técnico.
        </p>
      </header>

      <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          ['Todas', 'Em análise', 'Em andamento', 'Concluída'] as const
        ).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setOccFilter(st)}
            className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              occFilter === st
                ? 'bg-[#174D3A] text-white'
                : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filteredOccs.map((occ) => {
          const Icon =
            occ.status === 'Concluída'
              ? Check
              : occ.status === 'Em andamento'
                ? Clock
                : VizinMaintenanceIcon;

          const statusStyles =
            occ.status === 'Concluída'
              ? 'bg-[#E8F3EC] text-[#174D3A]'
              : occ.status === 'Em andamento'
                ? 'bg-[#E0F2FE] text-[#0369A1]'
                : 'bg-[#FEF3C7] text-[#92400E]';

          return (
            <div
              key={occ.id}
              className="bg-white rounded-2xl border border-[#E5EBE6] p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] text-[#202923]">
                      {occ.title}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 font-mono-tabular">
                      {occ.code} · {occ.category} · {occ.dateLabel}
                    </p>
                    <p className="text-xs text-[#202923]/80 mt-2 leading-relaxed">
                      {occ.description}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${statusStyles}`}
                >
                  {occ.status}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E5EBE6]/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <p className="text-xs text-[#78847C] min-w-0 flex-1 sm:truncate">
                  {occ.adminNote || 'Sem parecer registrado.'}
                </p>
                <button
                  type="button"
                  onClick={() => openOccurrenceEditor(occ)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-4 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Atualizar status
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {occurrenceEditModal}
    </div>
  );
}
