'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  X,
} from 'lucide-react';
import { VizinCondoIcon, VizinGatePassIcon } from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { VizinLogo } from './VizinLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { LandingPage } from './LandingPage';

function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function AuthFlow() {
  const { authScreen, setAuthScreen, login, signup, resetPassword, showToast } = useVizinSupabase();

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  // Signup state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [condominium, setCondominium] = useState('');
  const [block, setBlock] = useState('');
  const [apartment, setApartment] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [signupError, setSignupError] = useState('');

  const forgotTriggerRef = useRef<HTMLButtonElement>(null);
  const forgotCloseRef = useRef<HTMLButtonElement>(null);
  const forgotDialogRef = useRef<HTMLDivElement>(null);

  // Modal acessível: fecha com Esc, move o foco ao abrir e devolve ao fechar
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setForgotOpen(false);
    };
    document.addEventListener('keydown', handleKey);

    if (forgotOpen) {
      forgotCloseRef.current?.focus();
    } else {
      forgotTriggerRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKey);
    };
  }, [forgotOpen]);

  // Splash renderiza a página de apresentação (evita flash branco inicial)
  if (authScreen === 'splash') {
    return <LandingPage />;
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Informe seu e-mail e senha para entrar.');
      return;
    }
    setLoginError('');
    try {
      await login(loginEmail, loginPassword);
    } catch (err: any) {
      setLoginError(err.message || 'Erro ao fazer login. Tente novamente.');
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !email.trim() ||
      !condominium.trim() ||
      !block.trim() ||
      !apartment.trim() ||
      signupPassword.length < 8
    ) {
      setSignupError('Preencha todos os campos e defina uma senha com ao menos 8 caracteres.');
      return;
    }
    setSignupError('');
    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        cpf: cpf.trim() || '000.000.000-00',
        phone: phone.trim() || '(85) 90000-0000',
        condominium: condominium.trim(),
        block: block.trim().toUpperCase(),
        apartment: apartment.trim(),
        password: signupPassword,
      });
      showToast('Conta criada com sucesso! Você já pode entrar.');
      setAuthScreen('login');
    } catch (err: any) {
      setSignupError(err.message || 'Erro ao criar conta. Tente novamente.');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotLoading(true);
    try {
      await resetPassword(forgotEmail.trim());
      setForgotSent(true);
      showToast(`Instruções enviadas para ${forgotEmail}`);
    } catch (err: any) {
      setForgotError(err.message || 'Erro ao enviar link de recuperação. Tente novamente.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F7F9F7] grid grid-cols-1 lg:grid-cols-12 overflow-x-hidden">
      {/* Desktop Left Brand Showcase */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-[#174D3A] relative overflow-hidden flex-col justify-between p-12 text-white">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#103629]/75 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[#103629]/75 pointer-events-none"
        />

        <div className="relative z-10">
          <VizinLogo variant="plain-white" size="lg" showWordmark wordmarkColor="white" />
          <h2 className="mt-12 font-display text-4xl font-extrabold leading-tight tracking-tight text-balance">
            Seu condomínio. Sua comunidade. Tudo conectado.
          </h2>
          <p className="mt-4 text-white/80 text-base leading-relaxed max-w-md">
            Comunicação clara entre moradores, síndico e portaria em uma experiência única, rápida e transparente.
          </p>
        </div>

        <div className="relative z-10 space-y-5 mt-12">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-[#35A879]" />
            </div>
            <div>
              <p className="font-semibold text-sm text-white">Comunicados e encomendas em tempo real</p>
              <p className="text-xs text-white/75 mt-0.5">
                Receba avisos do síndico e saiba na hora quando pacotes chegam na portaria.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <VizinGatePassIcon className="w-5 h-5 text-[#35A879]" />
            </div>
            <div>
              <p className="font-semibold text-sm text-white">Liberação ágil de visitantes</p>
              <p className="text-xs text-white/75 mt-0.5">
                Gere autorizações digitais antecipadas para convidados e prestadores.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <VizinCondoIcon className="w-5 h-5 text-[#35A879]" />
            </div>
            <div>
              <p className="font-semibold text-sm text-white">Reservas e financeiro organizados</p>
              <p className="text-xs text-white/75 mt-0.5">
                Agende áreas comuns e acesse boletos e comprovantes sem burocracia.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Interactive Auth Column */}
      <main className="lg:col-span-7 flex flex-col justify-center items-center px-4 py-6 sm:px-10 sm:py-8">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {authScreen === 'login' ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="mb-5 sm:mb-6 flex items-center justify-between gap-2 flex-wrap">
                  <VizinLogo variant="badge" size="md" />
                  <div className="flex items-center gap-2">
                    <PWAInstallButton variant="compact" />
                    <button
                      type="button"
                      onClick={() => setAuthScreen('splash')}
                      className="min-h-[44px] inline-flex items-center px-1 text-xs font-medium text-[#78847C] hover:text-[#174D3A] transition-colors cursor-pointer"
                    >
                      Ver apresentação
                    </button>
                  </div>
                </div>

                <h1 className="font-display text-2xl sm:text-[28px] leading-tight font-extrabold text-[#202923] text-balance">
                  Bom ter você por aqui.
                </h1>
                <p className="mt-1.5 sm:mt-2 text-sm text-[#78847C] leading-relaxed">
                  Entre para acompanhar tudo o que acontece no seu condomínio.
                </p>

                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-sm font-semibold text-[#202923] mb-1.5"
                    >
                      E-mail
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="mel@email.com"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] placeholder:text-[#78847C]/70 focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-semibold text-[#202923] mb-1.5"
                    >
                      Senha
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showLoginPass ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-12 pl-4 pr-12 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] placeholder:text-[#78847C]/70 focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((v) => !v)}
                        aria-label={showLoginPass ? 'Ocultar senha' : 'Mostrar senha'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#78847C] hover:text-[#202923]"
                      >
                        {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      ref={forgotTriggerRef}
                      onClick={() => {
                        setForgotSent(false);
                        setForgotError('');
                        setForgotEmail(loginEmail);
                        setForgotOpen(true);
                      }}
                      className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#35A879] hover:text-[#174D3A] transition-colors py-1"
                    >
                      Esqueci minha senha
                    </button>
                  </div>

                  {loginError && (
                    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors active:scale-[0.99] cursor-pointer"
                  >
                    Entrar
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E5EBE6]" />
                  <span className="text-xs text-[#78847C]">ou</span>
                  <div className="h-px flex-1 bg-[#E5EBE6]" />
                </div>

                <button
                  type="button"
                  onClick={() => setAuthScreen('signup')}
                  className="w-full h-12 rounded-xl bg-white border border-[#174D3A] text-[#174D3A] hover:bg-[#E8F3EC]/60 font-semibold text-[15px] transition-colors cursor-pointer"
                >
                  Primeiro acesso
                </button>

                <p className="mt-10 text-center text-xs text-[#78847C]">
                  Moradores · Síndicos · Portaria · Administração
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  onClick={() => setAuthScreen('login')}
                  className="mb-3 sm:mb-4 -ml-1.5 px-1.5 inline-flex items-center gap-2 text-sm font-semibold text-[#174D3A] hover:text-[#103629] min-h-[44px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao login</span>
                </button>

                <h1 className="font-display text-2xl sm:text-[28px] leading-tight font-extrabold text-[#202923]">
                  Criar conta
                </h1>
                <p className="mt-1.5 text-sm text-[#78847C]">
                  Preencha seus dados para acessar o VIZIN.
                </p>

                <form onSubmit={handleSignupSubmit} className="mt-6 space-y-3.5">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-sm font-semibold text-[#202923] mb-1"
                    >
                      Nome completo
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ana Mel Pereira"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-sm font-semibold text-[#202923] mb-1"
                    >
                      E-mail
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="mel@email.com"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="signup-cpf"
                        className="block text-sm font-semibold text-[#202923] mb-1"
                      >
                        CPF
                      </label>
                      <input
                        id="signup-cpf"
                        type="text"
                        value={cpf}
                        onChange={(e) => setCpf(formatCpf(e.target.value))}
                        placeholder="000.000.000-00"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="signup-phone"
                        className="block text-sm font-semibold text-[#202923] mb-1"
                      >
                        Telefone
                      </label>
                      <input
                        id="signup-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(formatPhone(e.target.value))}
                        placeholder="(85) 90000-0000"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-condo"
                      className="block text-sm font-semibold text-[#202923] mb-1"
                    >
                      Condomínio
                    </label>
                    <input
                      id="signup-condo"
                      type="text"
                      value={condominium}
                      onChange={(e) => setCondominium(e.target.value)}
                      placeholder="Residencial Jardim"
                      className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label
                        htmlFor="signup-block"
                        className="block text-sm font-semibold text-[#202923] mb-1"
                      >
                        Bloco
                      </label>
                      <input
                        id="signup-block"
                        type="text"
                        value={block}
                        onChange={(e) => setBlock(e.target.value)}
                        placeholder="A"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                      />
                    </div>
                    <div className="min-w-0">
                      <label
                        htmlFor="signup-apt"
                        className="block text-sm font-semibold text-[#202923] mb-1"
                      >
                        Apartamento
                      </label>
                      <input
                        id="signup-apt"
                        type="text"
                        value={apartment}
                        onChange={(e) => setApartment(e.target.value)}
                        placeholder="203"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#E5EBE6] text-sm font-mono-tabular text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-pass"
                      className="block text-sm font-semibold text-[#202923] mb-1"
                    >
                      Criar senha
                    </label>
                    <div className="relative">
                      <input
                        id="signup-pass"
                        type={showSignupPass ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full h-11 pl-4 pr-12 rounded-xl bg-white border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:ring-2 focus:ring-[#174D3A]/20 focus:border-[#174D3A]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPass((v) => !v)}
                        aria-label={showSignupPass ? 'Ocultar senha' : 'Mostrar senha'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#78847C] hover:text-[#202923]"
                      >
                        {showSignupPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {signupError && (
                    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {signupError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 mt-2 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer"
                  >
                    Criar conta
                  </button>
                </form>

                <p className="mt-8 text-center text-xs text-[#78847C]">
                  Novo cadastro é criado automaticamente como morador.<br />
                  Para Portaria ou Síndico, procure a administração.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setForgotOpen(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              ref={forgotDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="forgot-dialog-title"
              tabIndex={-1}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 border border-[#E5EBE6] shadow-xl max-h-[88dvh] overflow-y-auto"
            >
              <div
                aria-hidden="true"
                className="w-10 h-1 rounded-full bg-[#E5EBE6] mx-auto mb-3 sm:hidden"
              />
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F3EC] flex items-center justify-center text-[#174D3A]">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h2 id="forgot-dialog-title" className="font-display text-lg font-bold text-[#202923]">
                    Recuperar senha
                  </h2>
                </div>
                <button
                  type="button"
                  ref={forgotCloseRef}
                  onClick={() => setForgotOpen(false)}
                  aria-label="Fechar"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:bg-[#F7F9F7]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {forgotSent ? (
                <div className="py-3 text-center">
                  <CheckCircle2 className="w-10 h-10 text-[#35A879] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#202923]">
                    Link de redefinição enviado!
                  </p>
                  <p className="text-xs text-[#78847C] mt-1">
                    Verifique a caixa de entrada de {forgotEmail} para cadastrar uma nova senha.
                  </p>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="mt-5 w-full h-11 rounded-xl bg-[#174D3A] text-white text-sm font-semibold"
                  >
                    Voltar ao login
                  </button>
                </div>
              ) : (
                <>
                  {forgotError && (
                    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {forgotError}
                    </p>
                  )}
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <p className="text-sm text-[#78847C]">
                      Informe o e-mail cadastrado na administração do condomínio para receber o link de recuperação.
                    </p>
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="block text-sm font-semibold text-[#202923] mb-1.5"
                      >
                        E-mail
                      </label>
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm text-[#202923] focus:outline-none focus:border-[#174D3A]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold transition-colors"
                    >
                      {forgotLoading ? 'Enviando...' : 'Enviar link de recuperação'}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
