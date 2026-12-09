'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  Clock,
  X,
} from 'lucide-react';
import {
  VizinNoticesIcon,
  VizinReservationsIcon,
  VizinVisitorsIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { NoticeCategory, NoticeItem } from '@/lib/vizin-types';

type FilterTab = 'Todos' | NoticeCategory;

export function ComunicadosPage() {
  const {
    notices,
    markNoticeRead,
    publishNotice,
    deleteNotice,
    user,
    showToast,
    refetch,
  } = useVizinSupabase();

  const [filter, setFilter] = useState<FilterTab>('Todos');
  const [selected, setSelected] = useState<NoticeItem | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishForm, setPublishForm] = useState({
    title: '',
    category: 'Avisos' as NoticeCategory,
    summary: '',
    fullText: '',
    important: false,
  });
  const [publishError, setPublishError] = useState('');
  const [loading, setLoading] = useState(false);

  const isSindico = user.role === 'Síndico';

  const tabs: FilterTab[] = ['Todos', 'Avisos', 'Eventos', 'Manutenção'];

  const featured = notices.find((n) => n.important);
  const filteredList = notices.filter((n) => {
    if (filter === 'Todos') return !n.important;
    return n.category === filter && !n.important;
  });

  const showFeatured =
    featured && (filter === 'Todos' || featured.category === filter);

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishForm.title.trim() || !publishForm.summary.trim()) {
      setPublishError('Informe o título e o resumo do comunicado.');
      return;
    }
    setPublishError('');
    setLoading(true);
    try {
      await publishNotice({
        title: publishForm.title,
        category: publishForm.category,
        summary: publishForm.summary,
        fullText: publishForm.fullText || publishForm.summary,
        important: publishForm.important,
      });
      setPublishForm({
        title: '',
        category: 'Avisos',
        summary: '',
        fullText: '',
        important: false,
      });
      setPublishOpen(false);
      await refetch();
      showToast('Comunicado publicado com sucesso.');
    } catch {
      setPublishError('Erro ao publicar comunicado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este comunicado?')) return;
    setLoading(true);
    try {
      await deleteNotice(id);
      await refetch();
      showToast('Comunicado excluído.');
    } catch {
      showToast('Erro ao excluir comunicado.');
    } finally {
      setLoading(false);
  };
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
            Comunicados
          </h1>
          <p className="mt-1 text-sm text-[#78847C]">
            Fique por dentro de tudo o que acontece.
          </p>
        </div>

        {isSindico && (
          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#174D3A] text-white font-semibold text-sm transition-colors cursor-pointer hover:bg-[#103629]"
          >
            Publicar comunicado
          </button>
        )}
      </header>

      {isSindico && publishOpen && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setPublishOpen(false)}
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
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-display text-lg font-bold text-[#202923]">
                  Publicar comunicado
                </h3>
                <button
                  type="button"
                  onClick={() => setPublishOpen(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handlePublishSubmit} className="space-y-4">
                <div>
                  <span className="block text-sm font-semibold text-[#202923] mb-2">
                    Categoria
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(['Avisos', 'Eventos', 'Manutenção'] as NoticeCategory[]).map(
                      (cat) => {
                        const active = publishForm.category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() =>
                              setPublishForm((prev) => ({ ...prev, category: cat }))
                            }
                            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                              active
                                ? 'bg-[#174D3A] text-white'
                                : 'bg-[#F7F9F7] border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      }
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
                    value={publishForm.title}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, title: e.target.value }))
                    }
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
                    value={publishForm.summary}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, summary: e.target.value }))
                    }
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
                    value={publishForm.fullText}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, fullText: e.target.value }))
                    }
                    placeholder="Orientações detalhadas para os moradores..."
                    className="w-full p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
                  />
                </div>

                <label className="min-h-[44px] flex items-center gap-2.5 text-sm text-[#202923] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishForm.important}
                    onChange={(e) =>
                      setPublishForm((prev) => ({ ...prev, important: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#174D3A] rounded shrink-0"
                  />
                  <span>Destacar como comunicado importante</span>
                </label>

                {publishError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {publishError}
                  </p>
                )}

                <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setPublishOpen(false)}
                    className="w-full sm:flex-1 h-11 rounded-xl border border-[#E5EBE6] text-sm font-semibold text-[#202923] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:flex-1 h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Publicando...' : 'Publicar comunicado'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filtrar comunicados"
        className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {tabs.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#174D3A] text-white'
                  : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Featured Highlight Card */}
      {showFeatured && featured && (
        <button
          type="button"
          onClick={() => {
            markNoticeRead(featured.id);
            setSelected(featured);
          }}
          className="w-full text-left rounded-2xl bg-[#E8F3EC] border border-[#35A879]/50 hover:border-[#174D3A] p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <span className="inline-block px-2.5 py-1 rounded-lg bg-[#FDECEC] text-[#B42318] text-xs font-bold tracking-wide">
            IMPORTANTE
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-[#202923]">
            {featured.title}
          </h2>
          <p className="mt-1.5 text-sm text-[#202923]/80 leading-relaxed">
            {featured.summary}
          </p>
          <div className="mt-3.5 flex items-center gap-1.5 text-xs text-[#78847C]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {featured.dateLabel} · {featured.author}
            </span>
          </div>
        </button>
      )}

      {/* Recent List */}
      <section aria-label="Comunicados recentes">
        <h2 className="font-display text-lg font-bold text-[#202923] mb-3">
          Recentes
        </h2>

        {filteredList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
            <p className="text-sm text-[#78847C]">
              Nenhum comunicado adicional nesta categoria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filteredList.map((item) => {
              const Icon =
                item.category === 'Eventos'
                  ? VizinVisitorsIcon
                  : item.category === 'Manutenção'
                    ? VizinNoticesIcon
                    : item.title.toLowerCase().includes('horário')
                      ? Clock
                      : VizinReservationsIcon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markNoticeRead(item.id);
                    setSelected(item);
                  }}
                  className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[15px] text-[#202923] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#78847C] mt-0.5 truncate">
                        {item.dateLabel} · {item.author}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Detail Modal */}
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
              className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 border border-[#E5EBE6] shadow-xl max-h-[88dvh] overflow-y-auto"
            >
              <div
                aria-hidden="true"
                className="w-10 h-1 rounded-full bg-[#E5EBE6] mx-auto mb-3 sm:hidden"
              />
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#78847C]">
                    {selected.category} · {selected.dateLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[#202923]">
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-4 text-sm text-[#202923]/90 leading-relaxed">
                {selected.fullText}
              </p>

              <p className="mt-4 text-xs text-[#78847C]">
                Enviado por {selected.author}
              </p>

              {isSindico && (
                <button
                  type="button"
                  onClick={() => handleDeleteNotice(selected.id)}
                  className="mb-3 w-full h-11 rounded-xl border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 cursor-pointer"
                >
                  Excluir comunicado
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mt-3 w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold transition-colors"
              >
                Fechar comunicado
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
