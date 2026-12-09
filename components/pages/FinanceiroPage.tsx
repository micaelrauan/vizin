'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Copy,
  Download,
  X,
} from 'lucide-react';
import { VizinBoletoIcon } from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { InvoiceItem } from '@/lib/vizin-types';

type FinanceTab = 'Mensalidades' | 'Pagos' | 'Abertas' | 'Vencidas';

function formatBrl(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function FinanceiroPage() {
  const {
    user,
    invoices,
    payInvoice,
    updateInvoiceStatus,
    showToast,
    refetch,
  } = useVizinSupabase();

  const [tab, setTab] = useState<FinanceTab>('Mensalidades');
  const [activeInvoice, setActiveInvoice] = useState<InvoiceItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = invoices.filter((inv) => {
    if (tab === 'Mensalidades') return true;
    if (tab === 'Pagos') return inv.status === 'Pago';
    if (tab === 'Abertas') return inv.status === 'Em aberto';
    if (tab === 'Vencidas') return inv.status === 'Vencida';
    return true;
  });

  const isSindico = user.role === 'Síndico';

  const nextOpen = invoices.find((i) => i.status === 'Em aberto');
  const heroInvoice = nextOpen || invoices[0];

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado!`);
    } catch {
      showToast(`${label}: ${text}`);
    }
  };

  const handleDownloadReceipts = () => {
    const paid = invoices.filter((i) => i.status === 'Pago');
    if (paid.length === 0) {
      showToast('Ainda não há comprovantes pagos para baixar.');
      return;
    }
    const content = [
      `VIZIN — Comprovantes Condominiais`,
      `Condomínio: ${user.condominium}`,
      `Morador: ${user.name} · Bloco ${user.block} · Apto ${user.apartment}`,
      `--------------------------------------------------`,
      ...paid.map(
        (p) =>
          `${p.monthLabel} | Valor: ${formatBrl(p.amount)} | Pago em: ${p.paidDateLabel || p.dueDateLabel} | Status: Pago`
      ),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comprovantes-vizin-apto-${user.apartment}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Comprovantes baixados.');
  };

  const handlePayInvoice = async (id: string) => {
    if (!isSindico) {
      showToast('Apenas o síndico pode confirmar pagamento de faturas.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await payInvoice(id);
      setActiveInvoice(null);
      await refetch();
      showToast('Pagamento registrado com sucesso.');
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar pagamento.');
      showToast('Erro ao registrar pagamento.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInvoiceStatus = async (id: string, status: string) => {
    if (!isSindico) {
      showToast('Apenas o síndico pode alterar o status de faturas.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await updateInvoiceStatus(id, status as any);
      await refetch();
      showToast(`Status atualizado para ${status}.`);
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Financeiro
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Mensalidades, boletos e comprovantes.
        </p>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Financial Status Hero Card */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#174D3A] p-5 sm:p-7 text-white">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#103629]/80 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-sm text-white/85">Situação financeira</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#174D3A] text-xs font-bold">
                Em dia
              </span>
            </div>

            <p className="mt-2.5 sm:mt-3 font-display font-mono-tabular text-3xl sm:text-4xl font-extrabold tracking-tight">
              {formatBrl(heroInvoice?.amount || 0)}
            </p>
            <p className="mt-1.5 text-xs sm:text-sm text-white/80">
              {nextOpen
                ? `Próxima mensalidade · vence em ${nextOpen.dueDateLabel}/2026`
                : 'Todas as mensalidades estão quitadas'}
            </p>
          </div>

          {heroInvoice && (
            <button
              type="button"
              onClick={() => setActiveInvoice(heroInvoice)}
              className="w-full sm:w-auto sm:self-end min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#174D3A] hover:bg-[#E8F3EC] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Ver boleto
            </button>
          )}
        </div>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Filtrar mensalidades"
        className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {(['Mensalidades', 'Pagos', 'Abertas', 'Vencidas'] as FinanceTab[]).map((t) => {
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

      {/* Invoices List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
          <p className="text-sm text-[#78847C]">
            Nenhuma fatura encontrada neste filtro.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map((inv) => {
            const isOpen = inv.status === 'Em aberto';
            return (
              <button
                key={inv.id}
                type="button"
                onClick={() => setActiveInvoice(inv)}
                className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <VizinBoletoIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] text-[#202923] truncate">
                      {inv.monthLabel}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 font-mono-tabular truncate">
                      {formatBrl(inv.amount)} ·{' '}
                      {isOpen
                        ? `vence em ${inv.dueDateLabel}`
                        : `pago em ${inv.paidDateLabel}`}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    inv.status === 'Pago'
                      ? 'bg-[#E8F3EC] text-[#174D3A]'
                      : inv.status === 'Vencida'
                        ? 'bg-[#FDECEC] text-[#B42318]'
                        : inv.status === 'Em processamento'
                          ? 'bg-[#E0F2FE] text-[#0369A1]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  {inv.status}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Receipts Footer */}
      <div className="flex items-center justify-between pt-2">
        <h2 className="font-display text-lg font-bold text-[#202923]">
          Comprovantes
        </h2>
        <button
          type="button"
          onClick={handleDownloadReceipts}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Baixar todos</span>
        </button>
      </div>

      {/* Boleto / Receipt Modal */}
      <AnimatePresence>
        {activeInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setActiveInvoice(null)}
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
                  <p className="text-xs text-[#78847C]">
                    {user.condominium} · Bloco {user.block} · Apto{' '}
                    {user.apartment}
                  </p>
                  <h3 className="mt-0.5 font-display text-lg sm:text-xl font-extrabold text-[#202923]">
                    {activeInvoice.monthLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveInvoice(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#78847C]">Valor</span>
                  <span className="font-display font-mono-tabular text-xl font-extrabold text-[#202923]">
                    {formatBrl(activeInvoice.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#78847C]">Vencimento</span>
                  <span className="font-mono-tabular font-semibold text-[#202923]">
                    {activeInvoice.dueDateLabel}/2026
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#78847C]">Status</span>
                  <span className={`font-semibold ${
                    activeInvoice.status === 'Pago' ? 'text-[#174D3A]' : 'text-[#92400E]'
                  }`}>
                    {activeInvoice.status}
                  </span>
                </div>
              </div>

              {activeInvoice.status === 'Em aberto' && !loading ? (
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-[#202923] mb-1">
                      Linha digitável do boleto
                    </p>
                    <div className="flex items-center gap-2 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] p-3">
                      <code className="text-xs font-mono-tabular text-[#202923] break-all flex-1">
                        {activeInvoice.barcode}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(activeInvoice.barcode, 'Código de barras')
                        }
                        aria-label="Copiar código de barras"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#174D3A] hover:bg-[#E8F3EC] shrink-0"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(activeInvoice.pixCode, 'Pix Copia e Cola')
                      }
                      className="h-11 rounded-xl border border-[#174D3A] text-[#174D3A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E8F3EC]/60 cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copiar Pix</span>
                    </button>
                    {isSindico ? (
                      <button
                        type="button"
                        onClick={() => handlePayInvoice(activeInvoice.id)}
                        disabled={loading}
                        className="h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {loading ? (
                          <>Aguarde <span className="animate-spin ml-2">⟳</span></>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Registrar pagamento</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="h-11 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-[#78847C] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed"
                      >
                        <span>Apenas síndico pode registrar pagamento</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : activeInvoice.status === 'Pago' ? (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      handleDownloadReceipts();
                      setActiveInvoice(null);
                    }}
                    className="w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar comprovante</span>
                  </button>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="text-xs text-[#78847C] text-center">
                    A ação de pagamento está disponível apenas para faturas em aberto.
                  </p>
                </div>
              )}

              {loading && (
                <div className="mt-4 p-4 rounded-xl bg-[#F7F9F7] text-center text-xs text-[#78847C]">
                  Processando...
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
