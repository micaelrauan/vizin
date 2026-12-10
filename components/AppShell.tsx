'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  X,
} from 'lucide-react';
import {
  VizinFinanceIcon,
  VizinGatePassIcon,
  VizinHomeIcon,
  VizinNoticesIcon,
  VizinOccurrencesIcon,
  VizinPackagesIcon,
  VizinProfileIcon,
  VizinReservationsIcon,
  VizinVisitorsIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { AppRoute, UserRole } from '@/lib/vizin-types';
import { VizinLogo } from './VizinLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { HomePage } from './pages/HomePage';
import { ComunicadosPage } from './pages/ComunicadosPage';
import { VisitantesPage } from './pages/VisitantesPage';
import { ReservasPage } from './pages/ReservasPage';
import { OcorrenciasPage } from './pages/OcorrenciasPage';
import { EncomendasPage } from './pages/EncomendasPage';
import { FinanceiroPage } from './pages/FinanceiroPage';
import { PerfilPage } from './pages/PerfilPage';
import { PortariaPage } from './pages/PortariaPage';
import { SindicoPage } from './pages/SindicoPage';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const RESIDENT_DESKTOP_NAV: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: VizinHomeIcon },
  { id: 'comunicados', label: 'Comunicados', icon: VizinNoticesIcon },
  { id: 'visitantes', label: 'Visitantes', icon: VizinVisitorsIcon },
  { id: 'reservas', label: 'Reservas', icon: VizinReservationsIcon },
  { id: 'ocorrencias', label: 'Ocorrências', icon: VizinOccurrencesIcon },
  { id: 'encomendas', label: 'Encomendas', icon: VizinPackagesIcon },
  { id: 'financeiro', label: 'Financeiro', icon: VizinFinanceIcon },
  { id: 'perfil', label: 'Perfil', icon: VizinProfileIcon },
];

const RESIDENT_MOBILE_TABS: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: VizinHomeIcon },
  { id: 'comunicados', label: 'Comunicados', icon: VizinNoticesIcon },
  { id: 'reservas', label: 'Reservas', icon: VizinReservationsIcon },
  { id: 'encomendas', label: 'Encomendas', icon: VizinPackagesIcon },
  { id: 'perfil', label: 'Perfil', icon: VizinProfileIcon },
];

const PORTARIA_NAV: NavItem[] = [
  { id: 'portaria-inicio', label: 'Painel', icon: VizinGatePassIcon },
  { id: 'portaria-visitantes', label: 'Visitantes', icon: VizinVisitorsIcon },
  { id: 'portaria-encomendas', label: 'Encomendas', icon: VizinPackagesIcon },
  { id: 'comunicados', label: 'Comunicados', icon: VizinNoticesIcon },
  { id: 'perfil', label: 'Perfil', icon: VizinProfileIcon },
];

const SINDICO_NAV: NavItem[] = [
  { id: 'sindico-inicio', label: 'Painel', icon: VizinHomeIcon },
  { id: 'sindico-comunicados', label: 'Comunicados', icon: VizinNoticesIcon },
  { id: 'sindico-ocorrencias', label: 'Ocorrências', icon: VizinOccurrencesIcon },
  { id: 'reservas', label: 'Reservas', icon: VizinReservationsIcon },
  { id: 'financeiro', label: 'Financeiro', icon: VizinFinanceIcon },
  { id: 'perfil', label: 'Perfil', icon: VizinProfileIcon },
];

export function AppShell() {
  const {
    user,
    activeRoute,
    setActiveRoute,
    notices,
    packages,
    visitors,
    occurrences,
    markNoticeRead,
    showToast,
    toastMessage,
  } = useVizinSupabase();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Gaveta acessível: fecha com Esc, foco na gaveta ao abrir e devolve ao fechar
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotificationsOpen(false);
    };
    document.addEventListener('keydown', handleKey);

    if (notificationsOpen) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      drawerRef.current?.focus();
    } else {
      lastFocusedRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKey);
    };
  }, [notificationsOpen]);

  const pendingPackages = packages.filter((p) => p.status === 'Aguardando');
  const pendingVisitors = visitors.filter((v) => v.status === 'Aguardando');
  const openOccurrences = occurrences.filter((o) => o.status !== 'Concluída');
  const unreadNotices = notices.filter((n) => !n.read);

  const desktopNav =
    user.role === 'Portaria'
      ? PORTARIA_NAV
      : user.role === 'Síndico'
        ? SINDICO_NAV
        : RESIDENT_DESKTOP_NAV;

  const mobileTabs =
    user.role === 'Portaria'
      ? PORTARIA_NAV
      : user.role === 'Síndico'
        ? SINDICO_NAV
        : RESIDENT_MOBILE_TABS;

  const isSubPage =
    activeRoute === 'visitantes' ||
    activeRoute === 'ocorrencias' ||
    activeRoute === 'financeiro';

  const renderPage = () => {
    switch (activeRoute) {
      case 'inicio':
        return (
          <HomePage onOpenNotifications={() => setNotificationsOpen(true)} />
        );
      case 'comunicados':
        return <ComunicadosPage />;
      case 'visitantes':
        return <VisitantesPage />;
      case 'reservas':
        return <ReservasPage />;
      case 'ocorrencias':
        return <OcorrenciasPage />;
      case 'encomendas':
        return <EncomendasPage />;
      case 'financeiro':
        return <FinanceiroPage />;
      case 'perfil':
        return <PerfilPage />;
      case 'portaria-inicio':
        return <PortariaPage view="inicio" />;
      case 'portaria-visitantes':
        return <PortariaPage view="visitantes" />;
      case 'portaria-encomendas':
        return <PortariaPage view="encomendas" />;
      case 'sindico-inicio':
        return <SindicoPage view="inicio" />;
      case 'sindico-comunicados':
        return <SindicoPage view="comunicados" />;
      case 'sindico-ocorrencias':
        return <SindicoPage view="ocorrencias" />;
      default:
        return (
          <HomePage onOpenNotifications={() => setNotificationsOpen(true)} />
        );
    }
  };

  const getBadgeCount = (id: AppRoute) => {
    if (id === 'encomendas' || id === 'portaria-encomendas') {
      return pendingPackages.length;
    }
    if (id === 'portaria-visitantes') {
      return pendingVisitors.length;
    }
    if (id === 'sindico-ocorrencias') {
      return openOccurrences.length;
    }
    if (id === 'comunicados') {
      return unreadNotices.length;
    }
    return 0;
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F9F7] text-[#202923] flex overflow-x-hidden">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E5EBE6] px-4 py-6 justify-between z-30">
        <div>
          <div className="px-2 mb-8">
            <VizinLogo variant="badge" size="sm" showWordmark />
          </div>

          <nav aria-label="Menu principal" className="space-y-1">
            {desktopNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              const badgeCount = getBadgeCount(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveRoute(item.id)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E8F3EC] text-[#174D3A] font-bold ring-1 ring-[#35A879]/35'
                      : 'text-[#78847C] hover:bg-[#F7F9F7] hover:text-[#202923] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span className="font-mono-tabular text-xs font-bold text-[#174D3A]">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <PWAInstallButton variant="sidebar" />

          <button
            type="button"
            onClick={() => setActiveRoute('perfil')}
            className="w-full p-3 rounded-2xl bg-[#F7F9F7] hover:bg-[#E8F3EC]/60 border border-[#E5EBE6] flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#35A879] text-white font-display font-bold flex items-center justify-center shrink-0">
              {user.role === 'Portaria'
                ? 'P'
                : user.role === 'Síndico'
                  ? 'S'
                  : user.shortName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#202923] truncate">
                {user.role === 'Portaria'
                  ? 'Portaria Central'
                  : user.role === 'Síndico'
                    ? user.name || 'Síndico'
                    : user.name}
              </p>
              <p className="text-xs text-[#78847C] truncate">
                {user.role === 'Portaria'
                  ? 'Portaria'
                  : user.role === 'Síndico'
                    ? 'Administração · Síndico'
                    : `Bloco ${user.block} · Apto ${user.apartment}`}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:py-9">
          {/* Mobile Inline Back Bar for subpages accessible from Home quick actions */}
          {isSubPage && (
            <div className="lg:hidden mb-2 -ml-1.5">
              <button
                type="button"
                onClick={() => setActiveRoute('inicio')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D3A] min-h-[44px] px-1.5 rounded-xl active:bg-[#E8F3EC]/70 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Voltar ao Início</span>
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRoute}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (5 Tabs matching PDF) */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5EBE6] px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-center overflow-x-auto snap-x snap-mandatory"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeRoute === tab.id || (tab.id === 'inicio' && isSubPage);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveRoute(tab.id)}
              className="snap-start min-w-0 min-h-[48px] px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer whitespace-nowrap"
            >
              <span
                className={`px-2.5 sm:px-3.5 py-1 rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#E8F3EC] text-[#174D3A] ring-1 ring-[#35A879]/35'
                    : 'text-[#78847C]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </span>
              <span
                className={`text-[10px] sm:text-[11px] leading-tight truncate max-w-full ${
                  isActive
                    ? 'font-bold text-[#174D3A]'
                    : 'font-medium text-[#78847C]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Notifications Drawer/Modal */}
      <AnimatePresence>
        {notificationsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setNotificationsOpen(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="drawer-dialog-title"
              tabIndex={-1}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 border border-[#E5EBE6] shadow-xl max-h-[85dvh] overflow-y-auto"
            >
              <div
                aria-hidden="true"
                className="w-10 h-1 rounded-full bg-[#E5EBE6] mx-auto mb-3 sm:hidden"
              />
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <h3 id="drawer-dialog-title" className="font-display text-lg font-bold text-[#202923]">
                    Central de avisos
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5">
                {pendingPackages.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      setActiveRoute('encomendas');
                    }}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#E8F3EC]/70 border border-[#35A879]/30 hover:border-[#174D3A] transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#174D3A]">
                      Encomenda na portaria
                    </p>
                    <p className="text-sm font-semibold text-[#202923] mt-0.5">
                      {pkg.title}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5">
                      {pkg.arrivalLabel} · Código {pkg.pickupCode}
                    </p>
                  </button>
                ))}

                {notices.slice(0, 3).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNoticeRead(n.id);
                      setNotificationsOpen(false);
                      setActiveRoute('comunicados');
                    }}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] hover:border-[#35A879] transition-colors cursor-pointer"
                  >
                    <p className="text-xs text-[#78847C]">
                      {n.category} · {n.dateLabel}
                    </p>
                    <p className="text-sm font-semibold text-[#202923] mt-0.5">
                      {n.title}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm bg-[#103629] text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-center sm:text-left"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
