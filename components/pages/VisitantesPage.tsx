'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Copy,
  QrCode,
  Trash2,
  X,
} from 'lucide-react';
import {
  VizinPackagesIcon,
  VizinVisitorsIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { VisitorItem } from '@/lib/vizin-types';

export function VisitantesPage() {
  const {
    visitors,
    addVisitor,
    markVisitorArrived,
    cancelVisitor,
    showToast,
    refetch,
    user,
  } = useVizinSupabase();

  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [expectedTime, setExpectedTime] = useState('');
  const [apartment, setApartment] = useState(user.apartment || '');
  const [formError, setFormError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [activePass, setActivePass] = useState<VisitorItem | null>(null);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const currentTime = now.toISOString().slice(11, 16);

  // Valida que a data não é passada
  const isDateValid = !visitDate || visitDate >= today;

  const displayedVisitors = showAll ? visitors : visitors.slice(0, 4);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !document.trim()) {
      setFormError('Informe o nome completo e o documento do visitante.');
      return;
    }
    if (!isDateValid) {
      setFormError('Não é possível agendar visita para data passada.');
      return;
    }
    if (!apartment.trim()) {
      setFormError('Informe o apartamento de destino.');
      return;
    }
    setFormError('');
    setLoading(true);
    try {
      await addVisitor({
        name,
        document,
        visitDate,
        expectedTime: expectedTime || currentTime,
        apartment,
        residentId: undefined, // Será preenchido pelo serviço com o usuário autenticado
      });
      setName('');
      setDocument('');
      setVisitDate(today);
      setExpectedTime(currentTime);
      setApartment(user.apartment || '');
      refetch();
    } catch {
      setFormError('Erro ao cadastrar visitante. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Código ${code} copiado para compartilhar.`);
    } catch {
      showToast(`Código de acesso: ${code}`);
    }
  };

  const handleMarkArrived = async (id: string) => {
    setLoading(true);
    try {
      await markVisitorArrived(id);
      setActivePass(null);
      refetch();
    } catch {
      showToast('Erro ao confirmar entrada do visitante.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    setLoading(true);
    try {
      await cancelVisitor(id);
      setActivePass(null);
      refetch();
    } catch {
      showToast('Erro ao cancelar visitante.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Visitantes
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Autorize quem vai chegar.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* New Visitor Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#202923] mb-4">
            Novo visitante
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="visitor-name"
                className="block text-sm font-semibold text-[#202923] mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="visitor-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ricardo Almeida"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] placeholder:text-[#78847C]/70 focus:outline-none focus:border-[#174D3A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="visitor-doc"
                className="block text-sm font-semibold text-[#202923] mb-1.5"
              >
                Documento
              </label>
              <input
                id="visitor-doc"
                type="text"
                value={document}
                onChange={(e) => setDocument(e.target.value)}
                placeholder="CPF ou RG"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] placeholder:text-[#78847C]/70 focus:outline-none focus:border-[#174D3A] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-3">
              <div className="min-w-0">
                <label
                  htmlFor="visitor-date"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Data da visita
                </label>
                <input
                  id="visitor-date"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  min={today}
                  className="w-full min-w-0 h-11 px-3 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="visitor-time"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Horário previsto
                </label>
                <input
                  id="visitor-time"
                  type="time"
                  value={expectedTime}
                  onChange={(e) => setExpectedTime(e.target.value)}
                  className="w-full min-w-0 h-11 px-3 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="visitor-apartment"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Apartamento destino
                </label>
                <input
                  id="visitor-apartment"
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="203"
                  className="w-full min-w-0 h-11 px-3 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !isDateValid || !apartment.trim()}
              className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Processando...' : 'Gerar autorização'}
            </button>
          </form>
        </section>

        {/* Visitor History */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#202923]">
              Histórico de visitas
            </h2>
            {visitors.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 cursor-pointer"
              >
                {showAll ? 'Ver menos' : 'Ver todos'}
              </button>
            )}
          </div>

          {displayedVisitors.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
              <p className="text-sm text-[#78847C]">
                Nenhuma visita registrada ainda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayedVisitors.map((item) => {
                const isWaiting = item.status === 'Aguardando';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePass(item)}
                    className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                        {item.type === 'delivery' ? (
                          <VizinPackagesIcon className="w-5 h-5" />
                        ) : (
                          <VizinVisitorsIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[15px] text-[#202923] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#78847C] font-mono-tabular truncate">
                          {item.displayDate} · {item.code}
                        </p>
                        {item.apartment && (
                          <p className="text-xs text-[#78847C] mt-0.5">
                            Apto {item.apartment}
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
                      {item.status}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Visitor Gate Pass Modal */}
      <AnimatePresence>
        {activePass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setActivePass(null)}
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
                  Autorização da Portaria
                </h3>
                <button
                  type="button"
                  onClick={() => setActivePass(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-5 text-center">
                <div className="w-20 h-20 rounded-2xl bg-white border border-[#E5EBE6] mx-auto flex items-center justify-center text-[#174D3A]">
                  <QrCode className="w-11 h-11" />
                </div>
                <p className="mt-3 font-mono-tabular text-xl font-bold text-[#174D3A] tracking-wider">
                  {activePass.code}
                </p>
                <p className="mt-1 font-semibold text-base text-[#202923]">
                  {activePass.name}
                </p>
                <p className="text-xs text-[#78847C] mt-1">
                  {activePass.document} · {activePass.displayDate}
                  {activePass.apartment && ` · Apto ${activePass.apartment}`}
                </p>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyCode(activePass.code)}
                  className="w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copiar código de acesso</span>
                </button>

                {activePass.status === 'Aguardando' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleMarkArrived(activePass.id)}
                      disabled={loading}
                      className="h-11 rounded-xl border border-[#35A879] text-[#174D3A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#E8F3EC] cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmar entrada</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancel(activePass.id)}
                      disabled={loading}
                      className="h-11 rounded-xl border border-[#E5EBE6] text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-red-50 cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
