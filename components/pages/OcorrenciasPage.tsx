'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  Clock,
  X,
} from 'lucide-react';
import { VizinMaintenanceIcon } from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { OccurrenceCategory, OccurrenceItem } from '@/lib/vizin-types';

export function OcorrenciasPage() {
  const {
    occurrences,
    addOccurrence,
    updateOccurrence,
    refetch,
    user,
    showToast,
  } = useVizinSupabase();

  const [category, setCategory] = useState<OccurrenceCategory>('Manutenção');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [showOnlyCompleted, setShowOnlyCompleted] = useState(false);
  const [selected, setSelected] = useState<OccurrenceItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categories: OccurrenceCategory[] = [
    'Barulho',
    'Manutenção',
    'Segurança',
  ];

  const isSindico = user.role === 'Síndico';

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - images.length);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, reader.result as string].slice(0, 3));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setFormError('Descreva o ocorrido antes de enviar.');
      return;
    }
    setFormError('');
    setLoading(true);
    try {
      await addOccurrence({ category, description, images });
      setDescription('');
      setImages([]);
      refetch();
      showToast('Ocorrência registrada com sucesso.');
    } catch {
      setError('Erro ao enviar ocorrência. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const visibleList = showOnlyCompleted
    ? occurrences.filter((o) => o.status === 'Concluída')
    : occurrences;

  const handleUpdateStatus = async (id: string, status: string, adminNote: string) => {
    if (!isSindico) {
      showToast('Apenas o síndico pode atualizar o status de ocorrências.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await updateOccurrence(id, { status, adminNote });
      setSelected(null);
      refetch();
      showToast('Status da ocorrência atualizado.');
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar ocorrência.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Ocorrências
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Registre e acompanhe suas solicitações.
        </p>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* New Occurrence Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#202923] mb-4">
            Nova ocorrência
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="block text-sm font-semibold text-[#202923] mb-2">
                Categoria
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {categories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#174D3A] text-white'
                          : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="occ-desc"
                className="block text-sm font-semibold text-[#202923] mb-1.5"
              >
                Descrição
              </label>
              <textarea
                id="occ-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Vazamento na torneira do hall do 2º andar. Começou hoje de manhã."
                className="w-full p-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] placeholder:text-[#78847C]/70 focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
              />
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= 3}
                className="w-full min-h-[48px] px-4 rounded-xl border border-dashed border-[#35A879] bg-[#F7F9F7] hover:bg-[#E8F3EC]/60 text-[#174D3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>
                  Anexar imagens (até 3)
                  {images.length > 0 ? ` — ${images.length}/3` : ''}
                </span>
              </button>

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {images.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-xl overflow-hidden border border-[#E5EBE6] bg-[#F7F9F7]"
                    >
                      <Image
                        src={src}
                        alt={`Anexo ${idx + 1}`}
                        fill
                        sizes="120px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remover imagem ${idx + 1}`}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Processando...' : 'Enviar ocorrência'}
            </button>
          </form>
        </section>

        {/* Tracking List */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#202923]">
              Acompanhamento
            </h2>
            <button
              type="button"
              onClick={() => setShowOnlyCompleted((v) => !v)}
              className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 cursor-pointer"
            >
              {showOnlyCompleted ? 'Ver todas' : 'Histórico'}
            </button>
          </div>

          {visibleList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
              <p className="text-sm text-[#78847C]">
                Nenhuma ocorrência encontrada neste filtro.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleList.map((item) => {
                const Icon =
                  item.status === 'Concluída'
                    ? Check
                    : item.status === 'Em andamento'
                      ? Clock
                      : VizinMaintenanceIcon;

                const statusStyles =
                  item.status === 'Concluída'
                    ? 'bg-[#E8F3EC] text-[#174D3A]'
                    : item.status === 'Em andamento'
                      ? 'bg-[#E0F2FE] text-[#0369A1]'
                      : 'bg-[#FEF3C7] text-[#92400E]';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[15px] text-[#202923] truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#78847C] mt-0.5 font-mono-tabular truncate">
                          {item.code} · {item.dateLabel}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${statusStyles}`}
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

      {/* Occurrence Detail Modal */}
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
                  <p className="text-xs text-[#78847C] font-mono-tabular">
                    {selected.code} · {selected.category} · {selected.dateLabel}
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
                {selected.description}
              </p>

              {selected.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {selected.images.map((src, i) => (
                    <div
                      key={i}
                      className="relative w-full aspect-square rounded-xl overflow-hidden border border-[#E5EBE6]"
                    >
                      <Image
                        src={src}
                        alt={`Foto da ocorrência ${i + 1}`}
                        fill
                        sizes="140px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {selected.adminNote && (
                <div className="mt-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] p-3.5">
                  <p className="text-xs font-semibold text-[#174D3A]">
                    Retorno da administração ({selected.status})
                  </p>
                  <p className="mt-1 text-xs text-[#78847C] leading-relaxed">
                    {selected.adminNote}
                  </p>
                </div>
              )}

              {isSindico && !loading && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateStatus(selected.id, selected.status, selected.adminNote || '');
                  }}
                  className="mt-4 space-y-3"
                >
                  <div>
                    <span className="block text-sm font-semibold text-[#202923] mb-2">
                      Atualizar status
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      {(['Em análise', 'Em andamento', 'Concluída'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setSelected(prev => prev ? { ...prev, status: st } : null);
                          }}
                          className={`min-h-[42px] px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            selected.status === st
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
                      value={selected.adminNote || ''}
                      onChange={(e) => {
                        setSelected(prev => prev ? { ...prev, adminNote: e.target.value } : null);
                      }}
                      placeholder="Informe as providências tomadas para o morador acompanhar..."
                      className="w-full p-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white resize-none"
                    />
                  </div>
                  <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="w-full sm:flex-1 h-11 rounded-xl border border-[#E5EBE6] text-sm font-semibold text-[#202923] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:flex-1 h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {loading ? 'Aguarde...' : 'Salvar atualização'}
                    </button>
                  </div>
                </form>
              )}

              {!isSindico && selected.adminNote && (
                <div className="mt-4 p-3 rounded-xl bg-[#E8F3EC] text-[#174D3A] text-xs font-semibold">
                  Apenas o síndico pode atualizar o status desta ocorrência.
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mt-5 w-full h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold hover:bg-[#103629]"
              >
                Fechar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
