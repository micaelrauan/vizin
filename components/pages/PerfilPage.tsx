'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  LogOut,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { VizinGatePassIcon } from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { UserRole } from '@/lib/vizin-types';
import { PWAInstallButton } from '../PWAInstallButton';

type ProfileModal = 'notifications' | 'privacy' | 'settings' | null;

export function PerfilPage() {
  const {
    user,
    notificationPrefs,
    privacyPrefs,
    setNotificationPrefs,
    setPrivacyPrefs,
    updateUserProfile,
    logout,
    showToast,
  } = useVizinSupabase();

  const [modal, setModal] = useState<ProfileModal>(null);
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone);
  const [editBlock, setEditBlock] = useState(user.block);
  const [editApt, setEditApt] = useState(user.apartment);

  const openSettings = () => {
    setEditName(user.name);
    setEditPhone(user.phone);
    setEditBlock(user.block);
    setEditApt(user.apartment);
    setModal('settings');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      name: editName.trim() || user.name,
      phone: editPhone.trim() || user.phone,
      block: editBlock.trim().toUpperCase() || user.block,
      apartment: editApt.trim() || user.apartment,
    });
    setModal(null);
    showToast('Dados atualizados.');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Profile Banner */}
      <section className="rounded-2xl sm:rounded-3xl bg-[#174D3A] p-5 sm:p-6 text-white flex items-center gap-3.5 sm:gap-4">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#35A879] text-white font-display font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0">
          {user.role === 'Portaria'
            ? 'P'
            : user.role === 'Síndico'
              ? 'S'
              : user.shortName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight truncate">
            {user.role === 'Portaria'
              ? 'Portaria Central'
              : user.role === 'Síndico'
                ? 'Carlos Mendes'
                : user.name}
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-0.5 truncate">
            {user.role === 'Portaria'
              ? `Guarita 01 · ${user.condominium}`
              : user.role === 'Síndico'
                ? `Administração · ${user.condominium}`
                : `Apto ${user.apartment} · Bloco ${user.block}`}
          </p>
          <span className="mt-2 inline-block px-3 py-0.5 rounded-full bg-[#103629] text-white text-xs font-semibold">
            {user.role}
          </span>
        </div>
      </section>

      {/* Dados do cartão do apartamento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#202923]">
              Dados do apartamento
            </h2>
            <button
              type="button"
              onClick={openSettings}
              className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 shrink-0 cursor-pointer"
            >
              Editar
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5EBE6] divide-y divide-[#E5EBE6]/70">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-sm text-[#78847C] shrink-0">Condomínio</span>
              <span className="text-sm font-semibold text-[#202923] text-right min-w-0 truncate">
                {user.condominium}
              </span>
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-sm text-[#78847C] shrink-0">Bloco e apartamento</span>
              <span className="text-sm font-semibold text-[#202923] font-mono-tabular text-right whitespace-nowrap">
                Bloco {user.block} · {user.apartment}
              </span>
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-sm text-[#78847C] shrink-0">E-mail</span>
              <span className="text-sm font-semibold text-[#202923] text-right min-w-0 truncate">
                {user.email}
              </span>
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="text-sm text-[#78847C] shrink-0">Perfil de acesso</span>
              <span className="text-sm font-semibold text-[#202923] text-right whitespace-nowrap">
                {user.role}
              </span>
              <span className="text-xs text-[#78847C] ml-2">
                {user.role === 'Morador(a)' && (
                  <>
                    (definido pela administração)
                  </>
                )}
              </span>
            </div>
          </div>
        </section>

        {/* Action Rows */}
        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#202923] hidden lg:block">
            Preferências e conta
          </h2>

          <PWAInstallButton variant="card" />

          <button
            type="button"
            onClick={() => setModal('notifications')}
            className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[15px] text-[#202923]">
                  Notificações
                </p>
                <p className="text-xs text-[#78847C] mt-0.5 truncate">
                  Avisos, encomendas e reservas
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setModal('privacy')}
            className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                <VizinGatePassIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[15px] text-[#202923]">
                  Privacidade
                </p>
                <p className="text-xs text-[#78847C] mt-0.5 truncate">
                  Dados e permissões
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={openSettings}
            className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-[#35A879] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[15px] text-[#202923]">
                  Configurações
                </p>
                <p className="text-xs text-[#78847C] mt-0.5 truncate">
                  Dados cadastrais e preferências
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={async () => {
              await logout();
            }}
            className="w-full text-left bg-white rounded-2xl border border-[#E5EBE6] hover:border-red-300 p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[15px] text-[#202923]">
                  Sair da conta
                </p>
                <p className="text-xs text-[#78847C] mt-0.5 truncate">
                  Encerrar sessão neste aparelho
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#78847C] shrink-0" />
          </button>
        </section>
      </div>

      {/* Sub-Modals */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setModal(null)}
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
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-display text-lg font-bold text-[#202923] min-w-0">
                  {modal === 'notifications'
                    ? 'Preferências de notificações'
                    : modal === 'privacy'
                      ? 'Privacidade e permissões'
                      : 'Configurações da conta'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {modal === 'notifications' && (
                <div className="space-y-3">
                  {[
                    {
                      key: 'avisosUrgentes' as const,
                      label: 'Avisos urgentes do síndico',
                    },
                    {
                      key: 'chegadaEncomendas' as const,
                      label: 'Chegada de encomendas na portaria',
                    },
                    {
                      key: 'lembreteReservas' as const,
                      label: 'Lembretes de reservas agendadas',
                    },
                    {
                      key: 'vencimentoBoletos' as const,
                      label: 'Lembretes de vencimento de boletos',
                    },
                  ].map((item) => {
                    const checked = notificationPrefs[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] cursor-pointer"
                      >
                        <span className="text-sm font-medium text-[#202923]">
                          {item.label}
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setNotificationPrefs({
                              ...notificationPrefs,
                              [item.key]: e.target.checked,
                            })
                          }
                          className="w-5 h-5 accent-[#174D3A] rounded"
                        />
                      </label>
                    );
                  })}
                  <button
                    type="button"
                    onClick={async () => {
                      await setNotificationPrefs({
                        ...notificationPrefs,
                      });
                      setModal(null);
                      showToast('Preferências salvas.');
                    }}
                    className="mt-2 w-full h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold"
                  >
                    Salvar preferências
                  </button>
                </div>
              )}

              {modal === 'privacy' && (
                <div className="space-y-3">
                  {[
                    {
                      key: 'mostrarNoDiretorio' as const,
                      label: 'Exibir meu nome na lista de moradores do bloco',
                    },
                    {
                      key: 'autorizacaoRapidaPortaria' as const,
                      label: 'Permitir liberação rápida de entregas pela portaria',
                    },
                    {
                      key: 'receberResumoMensal' as const,
                      label: 'Receber resumo financeiro mensal por e-mail',
                    },
                  ].map((item) => {
                    const checked = privacyPrefs[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] cursor-pointer"
                      >
                        <span className="text-sm font-medium text-[#202923]">
                          {item.label}
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setPrivacyPrefs({
                              ...privacyPrefs,
                              [item.key]: e.target.checked,
                            })
                          }
                          className="w-5 h-5 accent-[#174D3A] rounded"
                        />
                      </label>
                    );
                  })}
                  <button
                    type="button"
                    onClick={async () => {
                      await setPrivacyPrefs({
                        ...privacyPrefs,
                      });
                      setModal(null);
                      showToast('Preferências de privacidade salvas.');
                    }}
                    className="mt-2 w-full h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold"
                  >
                    Concluir
                  </button>
                </div>
              )}

              {modal === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="edit-name"
                      className="block text-xs font-semibold text-[#202923] mb-1"
                    >
                      Nome completo
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-phone"
                      className="block text-xs font-semibold text-[#202923] mb-1"
                    >
                      Telefone
                    </label>
                    <input
                      id="edit-phone"
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="edit-block"
                        className="block text-xs font-semibold text-[#202923] mb-1"
                      >
                        Bloco
                      </label>
                      <input
                        id="edit-block"
                        type="text"
                        value={editBlock}
                        onChange={(e) => setEditBlock(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm"
                      />
                    </div>
                    <div className="min-w-0">
                      <label
                        htmlFor="edit-apt"
                        className="block text-xs font-semibold text-[#202923] mb-1"
                      >
                        Apartamento
                      </label>
                      <input
                        id="edit-apt"
                        type="text"
                        value={editApt}
                        onChange={(e) => setEditApt(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold"
                  >
                    Salvar alterações
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
