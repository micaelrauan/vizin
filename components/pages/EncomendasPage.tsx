'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, CheckCircle2, X } from 'lucide-react';
import { VizinPackagesIcon } from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { PackageItem } from '@/lib/vizin-types';

type PackageTab = 'Todas' | 'Aguardando' | 'Retiradas';

export function EncomendasPage() {
  const {
    packages,
    confirmPackagePickup,
    refetch,
    user,
    showToast,
  } = useVizinSupabase();

  const [tab, setTab] = useState<PackageTab>('Todas');
  const [selected, setSelected] = useState<PackageItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStaff = user.role === 'Portaria' || user.role === 'Síndico';

  const pendingCount = packages.filter((p) => p.status === 'Aguardando').length;

  const filtered = packages.filter((p) => {
    // Morador(a) vê apenas suas próprias encomendas (por apartment ou resident_id)
    if (!isStaff && p.apartment !== user.apartment) {
      return false;
    }
    if (tab === 'Todas') return true;
    if (tab === 'Aguardando') return p.status === 'Aguardando';
    return p.status === 'Retirada';
  });

  const handleConfirmPickup = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await confirmPackagePickup(id);
      setSelected(null);
      refetch();
      showToast('Retirada confirmada com sucesso.');
    } catch (err: any) {
      setError(err.message || 'Erro ao confirmar retirada.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Encomendas
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Tudo o que chegou na portaria.
        </p>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Hero Alert Banner */}
      <section className="rounded-2xl sm:rounded-3xl bg-[#174D3A] p-4 sm:p-6 text-white flex items-center gap-3.5 sm:gap-4">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#35A879] text-white flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base sm:text-lg font-bold leading-snug">
            {pendingCount > 0
              ? 'Nova encomenda na portaria'
              : 'Nenhuma encomenda pendente'}
          </h2>
          <p className="text-xs sm:text-sm text-white/85 mt-0.5 leading-relaxed">
            {pendingCount === 1
              ? 'Você tem 1 encomenda aguardando retirada.'
              : pendingCount > 1
                ? `Você tem ${pendingCount} encomendas aguardando retirada.`
                : 'Todas as suas entregas já foram retiradas.'}
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filtrar encomendas"
        className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {(['Todas', 'Aguardando', 'Retiradas'] as PackageTab[]).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t)}
              className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#174D3A] text-white'
                  : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Package Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
          <p className="text-sm text-[#78847C]">
            Nenhuma encomenda encontrada neste filtro.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map((pkg) => {
            const isWaiting = pkg.status === 'Aguardando';
            const isOwn = pkg.apartment === user.apartment;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelected(pkg)}
                className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <VizinPackagesIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] text-[#202923] truncate">
                      {pkg.title}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 truncate">
                      Para {pkg.recipient} · Apto {pkg.apartment} ·{' '}
                      {pkg.arrivalLabel}
                    </p>
                    {!isOwn && (
                      <p className="text-xs text-[#78847C] mt-0.5">
                        (Destinado a outro apartamento)
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className={`shrink-0 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    isWaiting
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'bg-[#E8F3EC] text-[#174D3A]'
                  }`}
                >
                  {pkg.status}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Package Detail & Pickup Confirmation Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 border border-[#E5EBE6] shadow-xl max-h-[88dvh] overflow-y-auto"
            >
              <div
                aria-hidden="true"
                className="w-10 h-1 rounded-full bg-[#E5EBE6] mx-auto mb-3 sm:hidden"
              />
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-[#202923]">
                  Detalhes da encomenda
                </h3>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-4 space-y-2">
                <p className="font-semibold text-base text-[#202923]">
                  {selected.title}
                </p>
                <p className="text-xs text-[#78847C]">
                  Destinatário: {selected.recipient} · Apto {selected.apartment}
                </p>
                <p className="text-xs text-[#78847C]">
                  Recebido na portaria: {selected.arrivalLabel}
                </p>
                <div className="pt-2 border-t border-[#E5EBE6] flex items-center justify-between">
                  <span className="text-xs text-[#78847C]">
                    Código de retirada
                  </span>
                  <span className="font-mono-tabular text-sm font-bold text-[#174D3A]">
                    {selected.pickupCode}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="w-full sm:flex-1 h-11 rounded-xl border border-[#E5EBE6] text-sm font-semibold text-[#202923] cursor-pointer"
                >
                  Fechar
                </button>
                {selected.status === 'Aguardando' && (
                  <button
                    type="button"
                    onClick={() => handleConfirmPickup(selected.id)}
                    disabled={loading}
                    className="w-full sm:flex-1 h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar retirada</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
