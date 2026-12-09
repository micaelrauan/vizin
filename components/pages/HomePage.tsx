'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  VizinFinanceIcon,
  VizinNoticesIcon,
  VizinOccurrencesIcon,
  VizinPackagesIcon,
  VizinReservationsIcon,
  VizinVisitorsIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { AppRoute, NoticeItem } from '@/lib/vizin-types';
import { PWAInstallButton } from '../PWAInstallButton';

interface HomePageProps {
  onOpenNotifications: () => void;
}

export function HomePage({ onOpenNotifications }: HomePageProps) {
  const {
    user,
    notices,
    reservations,
    packages,
    occurrences,
    setActiveRoute,
    markNoticeRead,
    dataLoading,
    dataError,
    refetch,
  } = useVizinSupabase();

  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

  if (dataLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-[#78847C]">Carregando dados do condomínio…</p>
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {dataError}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#174D3A] text-[#174D3A] font-semibold hover:bg-[#E8F3EC] cursor-pointer"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const unreadNoticesCount = notices.filter((n) => !n.read).length;
  const pendingPackagesCount = packages.filter((p) => p.status === 'Aguardando').length;
  const openOccurrencesCount = occurrences.filter((o) => o.status !== 'Concluída').length;
  const monthReservationsCount = reservations.length;

  const quickActions: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'reservas', label: 'Reservar espaços', icon: VizinReservationsIcon },
    { id: 'visitantes', label: 'Registrar visitantes', icon: VizinVisitorsIcon },
    { id: 'comunicados', label: 'Ver comunicados', icon: VizinNoticesIcon },
    { id: 'ocorrencias', label: 'Abrir ocorrência', icon: VizinOccurrencesIcon },
    { id: 'encomendas', label: 'Minhas encomendas', icon: VizinPackagesIcon },
    { id: 'financeiro', label: 'Meu financeiro', icon: VizinFinanceIcon },
  ];

  const latestUpdates = notices.slice(0, 2);

  const todayFormatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  const capitalizedDate =
    todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Top Greeting Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => setActiveRoute('perfil')}
            aria-label="Abrir perfil"
            className="w-12 h-12 rounded-full bg-[#35A879] text-white font-display font-bold text-lg flex items-center justify-center shrink-0 hover:bg-[#174D3A] transition-colors cursor-pointer"
          >
            {user.shortName.charAt(0).toUpperCase()}
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight truncate">
              Olá, {user.shortName}!
            </h1>
            <p className="text-sm text-[#78847C] truncate">{capitalizedDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notificações"
            className="relative min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white border border-[#E5EBE6] flex items-center justify-center text-[#202923] hover:border-[#174D3A] transition-colors shrink-0 cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNoticesCount > 0 && (
              <span className="sr-only">{unreadNoticesCount} avisos não lidos</span>
            )}
            {unreadNoticesCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#35A879]"
              />
            )}
          </button>
        </div>
      </header>

      {/* Hero Banner + Summary Grid on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        <section className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#174D3A] p-5 sm:p-8 text-white flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="absolute -right-10 -bottom-12 w-56 h-56 rounded-full bg-[#103629]/80 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute right-12 -top-16 w-40 h-40 rounded-full bg-[#35A879]/15 pointer-events-none"
          />

          <div className="relative z-10 max-w-md">
            <h2 className="font-display text-xl sm:text-[26px] font-extrabold leading-snug text-balance">
              Seu condomínio, mais conectado.
            </h2>
            <p className="mt-1.5 sm:mt-2 text-sm text-white/85 leading-relaxed">
              Moradores, portaria e administração em um só lugar.
            </p>
          </div>

          <div className="relative z-10 mt-5 sm:mt-6">
            <button
              type="button"
              onClick={() => setActiveRoute('comunicados')}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#174D3A] hover:bg-[#E8F3EC] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Ver novidades
            </button>
          </div>
        </section>

        {/* Condominium Summary Metrics */}
        <section
          aria-label="Resumo do condomínio"
          className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-[#E5EBE6] p-4 sm:p-6 flex flex-col justify-between"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-3.5 sm:mb-4">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#202923]">
              Resumo do condomínio
            </h2>
            <span className="text-xs text-[#78847C]">
              {user.condominium} · Bloco {user.block}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveRoute('reservas')}
              className="min-w-0 rounded-xl sm:rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 hover:border-[#35A879] p-3 sm:p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                {monthReservationsCount}
              </span>
              <span className="mt-1 block text-[11px] sm:text-xs text-[#202923]/80 leading-snug">
                Reservas no mês
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('encomendas')}
              className="min-w-0 rounded-xl sm:rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 hover:border-[#35A879] p-3 sm:p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                {pendingPackagesCount}
              </span>
              <span className="mt-1 block text-[11px] sm:text-xs text-[#202923]/80 leading-snug">
                Encomendas novas
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('ocorrencias')}
              className="min-w-0 rounded-xl sm:rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 hover:border-[#35A879] p-3 sm:p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                {openOccurrencesCount}
              </span>
              <span className="mt-1 block text-[11px] sm:text-xs text-[#202923]/80 leading-snug">
                Ocorrências abertas
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* 6 Quick Actions Grid */}
      <section aria-label="Acesso rápido">
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => setActiveRoute(action.id)}
                className="group bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 sm:gap-3 min-h-[104px] sm:min-h-[112px] transition-all hover:shadow-sm active:scale-[0.98] cursor-pointer"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#E8F3EC] group-hover:bg-[#174D3A] text-[#174D3A] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] sm:text-[13px] font-semibold text-[#202923] leading-tight">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Updates */}
      <section aria-label="Últimas atualizações">
        <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3.5">
          <h2 className="font-display text-lg font-bold text-[#202923]">
            Últimas atualizações
          </h2>
          <button
            type="button"
            onClick={() => setActiveRoute('comunicados')}
            className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] transition-colors min-h-[44px] px-1 shrink-0 cursor-pointer"
          >
            Ver todos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {latestUpdates.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markNoticeRead(item.id);
                setSelectedNotice(item);
              }}
              className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                  {item.category === 'Manutenção' ? (
                    <VizinNoticesIcon className="w-5 h-5" />
                  ) : (
                    <VizinReservationsIcon className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#202923] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#78847C] mt-0.5 truncate">
                    {item.dateLabel} · {item.author}
                  </p>
                </div>
              </div>

              {item.important ? (
                <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#FDECEC] text-[#B42318] text-xs font-semibold">
                  Importante
                </span>
              ) : (
                <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Notice Detail Modal */}
      <AnimatePresence>
        {selectedNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setSelectedNotice(null)}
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
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#78847C]">
                    {selectedNotice.category} · {selectedNotice.dateLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[#202923]">
                    {selectedNotice.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNotice(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 text-sm text-[#202923]/90 leading-relaxed">
                {selectedNotice.fullText}
              </p>

              <p className="mt-4 text-xs text-[#78847C]">
                Publicado por {selectedNotice.author}
              </p>

              <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNotice(null);
                    setActiveRoute('comunicados');
                  }}
                  className="w-full sm:flex-1 h-11 rounded-xl border border-[#E5EBE6] text-[#202923] text-sm font-semibold hover:bg-[#F7F9F7] cursor-pointer"
                >
                  Ver comunicados
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNotice(null)}
                  className="w-full sm:flex-1 h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold hover:bg-[#103629] cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
