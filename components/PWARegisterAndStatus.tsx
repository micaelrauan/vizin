'use client';

import React, { useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/usePWAInstall';

export function PWARegisterAndStatus() {
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator
    ) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch(() => undefined);
    }
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 sm:max-w-sm bg-[#202923] text-white px-4 py-2.5 rounded-xl shadow-lg border border-white/10 flex items-center gap-2.5 text-xs font-medium"
    >
      <WifiOff className="w-4 h-4 text-[#FEF3C7] shrink-0" />
      <span>Modo offline — exibindo dados salvos no aparelho.</span>
    </div>
  );
}
