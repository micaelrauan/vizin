'use client';

import React, { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const [stage, setStage] = useState<'loading' | 'form' | 'success' | 'error'>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();

    // Extrai o token de recuperação do hash da URL (#access_token=...&refresh_token=...)
    const hash = window.location.hash.slice(1);
    const params = new URLSearchParams(hash);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const errorParam = params.get('error');

    Promise.resolve()
      .then(async () => {
        if (!active) return;

        if (errorParam) {
          setStage('error');
          setError('Link de recuperação inválido. Solicite um novo.');
          return;
        }

        if (!accessToken || !refreshToken) {
          setStage('error');
          setError('Link de recuperação inválido ou expirado. Solicite um novo.');
          return;
        }

        const { data, error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (!active) return;

        if (sessionError || !data?.user) {
          setStage('error');
          setError(sessionError?.message || 'Sessão de recuperação inválida.');
          return;
        }

        // Limpa o hash para não reaproveitar o link ao atualizar a página
        window.location.hash = '';
        setStage('form');
      })
      .catch(() => {
        if (active) {
          setStage('error');
          setError('Não foi possível validar o link de recuperação.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    setLoading(true);
    setError('');
    const supabase = getSupabaseBrowserClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message || 'Erro ao definir a nova senha.');
      return;
    }
    setStage('success');
  };

  if (stage === 'loading') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <p className="text-sm text-[#78847C]">Validando link de recuperação…</p>
      </div>
    );
  }

  if (stage === 'error') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </p>
      </div>
    );
  }

  if (stage === 'success') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-[#174D3A] font-semibold">Senha atualizada com sucesso!</p>
        <p className="text-xs text-[#78847C]">Você já pode entrar com a nova senha.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        <h2 className="text-lg font-bold text-[#202923]">Nova senha</h2>
        <p className="text-sm text-[#78847C]">
          Defina uma nova senha para acessar o VIZIN.
        </p>

        <div>
          <label
            htmlFor="reset-password"
            className="block text-sm font-semibold text-[#202923] mb-1"
          >
            Nova senha
          </label>
          <input
            id="reset-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
          />
        </div>

        <div>
          <label
            htmlFor="reset-confirm"
            className="block text-sm font-semibold text-[#202923] mb-1"
          >
            Confirmar senha
          </label>
          <input
            id="reset-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
            className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
          />
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold transition-colors disabled:opacity-60"
        >
          {loading ? 'Atualizando…' : 'Definir nova senha'}
        </button>
      </form>
    </div>
  );
}
