'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { VizinLogo } from './VizinLogo';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';

export function LandingPage() {
  const { setAuthScreen, isAuthenticated } = useVizinSupabase();

  // Se já estiver autenticado, redireciona para o dashboard
  if (isAuthenticated) {
    return null;
  }

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-[#174D3A] flex flex-col items-center justify-center overflow-hidden px-6 py-10"
    >
      {/* Background shapes */}
      <div
        aria-hidden="true"
        className="absolute -top-28 -right-24 w-80 h-80 md:w-[500px] md:h-[500px] rounded-full bg-[#103629]/60 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-24 w-80 h-80 md:w-[500px] md:h-[500px] rounded-full bg-[#103629]/60 pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl">
        <VixinLogoWrapper />
        <h1 className="mt-6 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Seu condomínio.<br />
          Sua comunidade.<br />
          Tudo conectado.
        </h1>
        <p className="mt-4 sm:mt-6 text-base sm:text-lg text-white/90 max-w-lg leading-relaxed">
          Comunicação clara entre moradores, síndico e portaria em uma experiência única, rápida e transparente.
        </p>

        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setAuthScreen('login')}
            className="w-full sm:w-auto min-h-[52px] px-8 sm:px-12 rounded-xl bg-white text-[#174D3A] hover:bg-[#E8F3EC] font-display font-extrabold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
          >
            Entrar <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        <p className="mt-12 sm:mt-14 text-xs text-white/60">
          Moradores · Síndicos · Portaria · Administração
        </p>
      </div>
    </div>
  );
}

function VixinLogoWrapper() {
  return (
    <div className="w-20 h-20 md:w-24 md:h-24 rounded-[30px] bg-[#35A879] flex items-center justify-center shadow-lg shadow-[#35A879]/40">
      <svg
        width={32}
        height={32}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M19 14L24 9L29 14"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 19L24 38L37 19"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
