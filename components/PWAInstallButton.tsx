'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card' | 'sidebar';
  onInstalled?: () => void;
}

export function PWAInstallButton({
  variant = 'compact',
  onInstalled,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok && onInstalled) {
        onInstalled();
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleAction}
          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Instalar app VIZIN</span>
        </button>
      ) : variant === 'card' ? (
        <button
          type="button"
          onClick={handleAction}
          className="w-full text-left bg-[#E8F3EC]/80 hover:bg-[#E8F3EC] rounded-2xl border border-[#35A879]/40 hover:border-[#174D3A] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-full bg-[#174D3A] text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[15px] text-[#202923]">
                Instalar aplicativo VIZIN
              </p>
              <p className="text-xs text-[#78847C] mt-0.5 truncate">
                {isIOS
                  ? 'Adicionar à tela de início do iPhone'
                  : 'Acesse direto da tela inicial'}
              </p>
            </div>
          </div>
          <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#174D3A] text-white text-xs font-semibold whitespace-nowrap">
            Instalar
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          aria-label="Instalar aplicativo VIZIN"
          className="min-h-[44px] px-3 sm:px-3.5 rounded-full bg-[#E8F3EC] hover:bg-[#174D3A] text-[#174D3A] hover:text-white border border-[#35A879]/40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Instalar</span>
        </button>
      )}

      {/* iOS Safari Guided Installation Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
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
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#202923]">
                    Instalar no iPhone ou iPad
                  </h3>
                  <p className="text-xs text-[#78847C] mt-0.5">
                    Adicione o VIZIN à sua tela de início em 2 passos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7] shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-3.5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <Share className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#202923]">
                      1. Toque em Compartilhar
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 leading-relaxed">
                      Na barra do Safari, toque no ícone de compartilhamento.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-3.5 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#202923]">
                      2. Adicionar à Tela de Início
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 leading-relaxed">
                      Role as opções até encontrar &ldquo;Adicionar à Tela de Início&rdquo; e confirme.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
