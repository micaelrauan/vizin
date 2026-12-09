'use client';

import React from 'react';
import { VizinSupabaseProvider, useVizinSupabase } from '@/lib/vizin-supabase-context';
import { AuthFlow } from '@/components/AuthFlow';
import { AppShell } from '@/components/AppShell';
import { LandingPage } from '@/components/LandingPage';

function VizinRoot() {
  const { hydrated, isAuthenticated, authScreen } = useVizinSupabase();

  if (isAuthenticated) {
    return <AppShell />;
  }

  return (
    <div className="relative min-h-[100dvh] w-full">
      {authScreen === 'landing' ? (
        <LandingPage />
      ) : (
        <AuthFlow />
      )}
    </div>
  );
}

export default function Page() {
  return (
    <VizinSupabaseProvider>
      <VizinRoot />
    </VizinSupabaseProvider>
  );
}
