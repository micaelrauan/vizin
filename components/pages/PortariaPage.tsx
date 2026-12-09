'use client';

import React, { useState } from 'react';
import { CheckCircle2, QrCode, Search } from 'lucide-react';
import {
  VizinGatePassIcon,
  VizinPackagesIcon,
  VizinVisitorsIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { PWAInstallButton } from '../PWAInstallButton';

interface PortariaPageProps {
  view: 'inicio' | 'visitantes' | 'encomendas';
}

export function PortariaPage({ view }: PortariaPageProps) {
  const {
    user,
    visitors,
    packages,
    setActiveRoute,
    validateVisitorCode,
    markVisitorArrived,
    addVisitor,
    addPackage,
    confirmPackagePickup,
    refetch,
    showToast,
  } = useVizinSupabase();

  const isStaff = user.role === 'Portaria' || user.role === 'Síndico';

  // Quick code validator
  const [codeQuery, setCodeQuery] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Visitor walk-in form & filter
  const [visitorFilter, setVisitorFilter] = useState<
    'Todos' | 'Aguardando' | 'Concluída'
  >('Todos');
  const [walkInName, setWalkInName] = useState('');
  const [walkInDoc, setWalkInDoc] = useState('');

  // Package intake form & filter
  const [packageFilter, setPackageFilter] = useState<
    'Todas' | 'Aguardando' | 'Retirada'
  >('Todas');
  const [carrier, setCarrier] = useState('Amazon');
  const [packageDesc, setPackageDesc] = useState('');
  const [recipient, setRecipient] = useState('');
  const [apartment, setApartment] = useState('');
  const [packageError, setPackageError] = useState('');

  if (!isStaff) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <header>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
            Portaria
          </h1>
          <p className="mt-1 text-sm text-[#78847C]">
            Acesso restrito à portaria e síndico.
          </p>
        </header>
        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-8 text-center">
          <p className="text-sm text-[#78847C]">
            Seu perfil não tem autorização para acessar o módulo de portaria.
          </p>
        </div>
      </div>
    );
  }

  const pendingVisitors = visitors.filter((v) => v.status === 'Aguardando');
  const concludedVisitors = visitors.filter((v) => v.status === 'Concluída');
  const pendingPackages = packages.filter((p) => p.status === 'Aguardando');

  const handleValidateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await validateVisitorCode(codeQuery);
    if (res.ok && res.visitor) {
      setCodeFeedback({
        type: 'ok',
        text: `Entrada liberada: ${res.visitor.name} (${res.visitor.code}).`,
      });
      setCodeQuery('');
      refetch();
    } else {
      setCodeFeedback({
        type: 'error',
        text: res.error || 'Código não encontrado.',
      });
    }
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim() || !walkInDoc.trim()) return;
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    try {
      await addVisitor({
        name: walkInName,
        document: walkInDoc,
        visitDate: `${yyyy}-${mm}-${dd}`,
        expectedTime: `${hh}:${min}`,
      });
      setWalkInName('');
      setWalkInDoc('');
      refetch();
    } catch {
      showToast('Erro ao registrar visitante.');
    }
  };

  const handlePackageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim() || !apartment.trim()) {
      setPackageError('Informe o destinatário e o número do apartamento.');
      return;
    }
    setPackageError('');
    const title = packageDesc.trim()
      ? `${packageDesc.trim()} — ${carrier}`
      : `Pacote — ${carrier}`;
    try {
      await addPackage({
        title,
        carrier,
        recipient,
        apartment,
      });
      setPackageDesc('');
      refetch();
    } catch {
      showToast('Erro ao registrar encomenda.');
    }
  };

  if (view === 'inicio') {
    return (
      <div className="space-y-5 sm:space-y-7">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#35A879] text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
              P
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight truncate">
                Portaria Central
              </h1>
              <p className="text-sm text-[#78847C] truncate">
                Guarita 01 · {user.condominium}
              </p>
            </div>
          </div>
          <PWAInstallButton variant="compact" />
        </header>

        {/* Hero + Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <section className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#174D3A] p-5 sm:p-8 text-white flex flex-col justify-between">
            <div
              aria-hidden="true"
              className="absolute -right-10 -bottom-12 w-56 h-56 rounded-full bg-[#103629]/80 pointer-events-none"
            />
            <div className="relative z-10 max-w-md">
              <h2 className="font-display text-xl sm:text-[26px] font-extrabold leading-snug text-balance">
                Controle de acesso e entregas.
              </h2>
              <p className="mt-1.5 sm:mt-2 text-sm text-white/85 leading-relaxed">
                Valide códigos de autorização na entrada e notifique moradores assim que novas encomendas chegarem.
              </p>
            </div>

            <div className="relative z-10 mt-5 sm:mt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveRoute('portaria-encomendas')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#174D3A] hover:bg-[#E8F3EC] font-semibold text-sm transition-colors cursor-pointer"
              >
                Registrar encomenda
              </button>
              <button
                type="button"
                onClick={() => setActiveRoute('portaria-visitantes')}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Ver visitantes
              </button>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-[#E5EBE6] p-4 sm:p-6 flex flex-col justify-between">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#202923] mb-3.5 sm:mb-4">
              Plantão da guarita
            </h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setActiveRoute('portaria-visitantes')}
                className="min-w-0 rounded-xl sm:rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 p-3 sm:p-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                  {pendingVisitors.length}
                </span>
                <span className="mt-1 block text-[11px] sm:text-xs text-[#202923]/80 leading-snug">
                  Visitantes aguardando
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveRoute('portaria-encomendas')}
                className="min-w-0 rounded-xl sm:rounded-2xl bg-[#E8F3EC]/70 hover:bg-[#E8F3EC] border border-[#35A879]/25 p-3 sm:p-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                  {pendingPackages.length}
                </span>
                <span className="mt-1 block text-[11px] sm:text-xs text-[#202923]/80 leading-snug">
                  Pacotes para entrega
                </span>
              </button>

              <div className="min-w-0 rounded-xl sm:rounded-2xl bg-[#F7F9F7] border border-[#E5EBE6] p-3 sm:p-3.5 text-left">
                <span className="block font-display font-mono-tabular text-xl sm:text-2xl font-extrabold text-[#174D3A]">
                  {concludedVisitors.length}
                </span>
                <span className="mt-1 block text-[11px] sm:text-xs text-[#78847C] leading-snug">
                  Acessos liberados
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Fast Gate Code Validator */}
        <section className="bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <VizinGatePassIcon className="w-5 h-5 text-[#174D3A]" />
            <h2 className="font-display text-lg font-bold text-[#202923]">
              Validar código de visitante
            </h2>
          </div>

          <form
            onSubmit={handleValidateCode}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <QrCode className="w-4 h-4 text-[#78847C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={codeQuery}
                onChange={(e) => setCodeQuery(e.target.value.toUpperCase())}
                placeholder="Digite o código (ex: VZ-8492)"
                className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular uppercase text-[#202923] focus:outline-none focus:border-[#174D3A] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Validar entrada
            </button>
          </form>

          {codeFeedback && (
            <p
              className={`mt-3 text-sm rounded-xl px-4 py-2.5 border ${
                codeFeedback.type === 'ok'
                  ? 'bg-[#E8F3EC] border-[#35A879]/40 text-[#174D3A] font-medium'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {codeFeedback.text}
            </p>
          )}
        </section>

        {/* Pending Visitors & Pending Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#202923]">
                Visitantes aguardando
              </h2>
              <button
                type="button"
                onClick={() => setActiveRoute('portaria-visitantes')}
                className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 shrink-0 cursor-pointer"
              >
                Gerenciar
              </button>
            </div>

            {pendingVisitors.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 text-center text-sm text-[#78847C]">
                Nenhum visitante aguardando liberação.
              </div>
            ) : (
              pendingVisitors.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-[#E5EBE6] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                      <VizinVisitorsIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#202923] truncate">
                        {v.name}
                      </p>
                      <p className="text-xs text-[#78847C] font-mono-tabular truncate">
                        {v.code} · {v.displayDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markVisitorArrived(v.id);
                      refetch();
                    }}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-4 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Liberar
                  </button>
                </div>
              ))
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#202923]">
                Encomendas na guarita
              </h2>
              <button
                type="button"
                onClick={() => setActiveRoute('portaria-encomendas')}
                className="text-sm font-semibold text-[#35A879] hover:text-[#174D3A] min-h-[44px] px-1 shrink-0 cursor-pointer"
              >
                Registrar
              </button>
            </div>

            {pendingPackages.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 text-center text-sm text-[#78847C]">
                Nenhuma encomenda aguardando retirada.
              </div>
            ) : (
              pendingPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-[#E5EBE6] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                      <VizinPackagesIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#202923] truncate">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-[#78847C] font-mono-tabular truncate">
                        Apto {pkg.apartment} · {pkg.recipient} · {pkg.pickupCode}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      confirmPackagePickup(pkg.id);
                      refetch();
                    }}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-4 rounded-xl border border-[#174D3A] text-[#174D3A] hover:bg-[#E8F3EC] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Entregar
                  </button>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    );
  }

  if (view === 'visitantes') {
    const filteredVisitors = visitors.filter((v) =>
      visitorFilter === 'Todos' ? true : v.status === visitorFilter
    );

    return (
      <div className="space-y-5 sm:space-y-6">
        <header>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
            Portaria — Visitantes
          </h1>
          <p className="mt-1 text-sm text-[#78847C]">
            Valide códigos de autorização ou registre acessos presenciais.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left: Validate Code + Manual Check-in */}
          <div className="lg:col-span-5 space-y-5">
            <section className="bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-5">
              <h2 className="font-display text-lg font-bold text-[#202923] mb-3">
                Validar código de acesso
              </h2>
              <form onSubmit={handleValidateCode} className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#78847C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={codeQuery}
                    onChange={(e) => setCodeQuery(e.target.value.toUpperCase())}
                    placeholder="Ex: VZ-8492"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular uppercase focus:outline-none focus:border-[#174D3A] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-sm font-semibold cursor-pointer"
                >
                  Validar e liberar
                </button>
              </form>
              {codeFeedback && (
                <p
                  className={`mt-3 text-xs rounded-xl px-3.5 py-2.5 border ${
                    codeFeedback.type === 'ok'
                      ? 'bg-[#E8F3EC] border-[#35A879]/40 text-[#174D3A]'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {codeFeedback.text}
                </p>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-5">
              <h2 className="font-display text-lg font-bold text-[#202923] mb-3">
                Entrada avulsa na guarita
              </h2>
              <form onSubmit={handleWalkInSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="walkin-name"
                    className="block text-xs font-semibold text-[#202923] mb-1"
                  >
                    Nome do visitante ou prestador
                  </label>
                  <input
                    id="walkin-name"
                    type="text"
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="João Técnico — Internet"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="walkin-doc"
                    className="block text-xs font-semibold text-[#202923] mb-1"
                  >
                    Documento
                  </label>
                  <input
                    id="walkin-doc"
                    type="text"
                    value={walkInDoc}
                    onChange={(e) => setWalkInDoc(e.target.value)}
                    placeholder="RG ou CPF"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl border border-[#174D3A] text-[#174D3A] hover:bg-[#E8F3EC] text-sm font-semibold cursor-pointer"
                >
                  Registrar entrada imediata
                </button>
              </form>
            </section>
          </div>

          {/* Right: Visitor Queue */}
          <div className="lg:col-span-7 space-y-4">
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(['Todos', 'Aguardando', 'Concluída'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setVisitorFilter(t)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    visitorFilter === t
                      ? 'bg-[#174D3A] text-white'
                      : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredVisitors.map((v) => (
                <div
                  key={v.id}
                  className={`bg-white rounded-2xl border border-[#E5EBE6] p-4 flex gap-3 ${
                    v.status === 'Aguardando'
                      ? 'flex-col sm:flex-row sm:items-center sm:justify-between'
                      : 'items-center justify-between'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                      <VizinVisitorsIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[15px] text-[#202923] truncate">
                        {v.name}
                      </p>
                      <p className="text-xs text-[#78847C] font-mono-tabular mt-0.5 truncate">
                        {v.code} · {v.document} · {v.displayDate}
                      </p>
                    </div>
                  </div>

                  {v.status === 'Aguardando' ? (
                    <button
                      type="button"
                      onClick={() => {
                        markVisitorArrived(v.id);
                        refetch();
                      }}
                      className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-4 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Liberar entrada
                    </button>
                  ) : (
                    <span className="px-2.5 sm:px-3 py-1 rounded-lg bg-[#E8F3EC] text-[#174D3A] text-xs font-semibold whitespace-nowrap shrink-0">
                      Concluída
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // view === 'encomendas'
  const filteredPackages = packages.filter((p) =>
    packageFilter === 'Todas' ? true : p.status === packageFilter
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Portaria — Encomendas
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Dê entrada nas entregas recebidas e confirme retiradas dos moradores.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Intake Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-6">
          <h2 className="font-display text-lg font-bold text-[#202923] mb-4">
            Registrar nova encomenda
          </h2>

          <form onSubmit={handlePackageSubmit} className="space-y-4">
            <div>
              <span className="block text-sm font-semibold text-[#202923] mb-2">
                Transportadora
              </span>
              <div className="flex flex-wrap gap-2">
                {['Amazon', 'Mercado Livre', 'Shopee', 'Correios'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCarrier(c)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                      carrier === c
                        ? 'bg-[#174D3A] text-white'
                        : 'bg-[#F7F9F7] border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="pkg-desc"
                className="block text-sm font-semibold text-[#202923] mb-1.5"
              >
                Tipo de volume
              </label>
              <input
                id="pkg-desc"
                type="text"
                value={packageDesc}
                onChange={(e) => setPackageDesc(e.target.value)}
                placeholder="Caixa média, envelope, pacote..."
                className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label
                  htmlFor="pkg-recipient"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Destinatário
                </label>
                <input
                  id="pkg-recipient"
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Mel"
                  className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="pkg-apt"
                  className="block text-sm font-semibold text-[#202923] mb-1.5"
                >
                  Apartamento
                </label>
                <input
                  id="pkg-apt"
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="203"
                  className="w-full h-11 px-4 rounded-xl bg-[#F7F9F7] border border-[#E5EBE6] text-sm font-mono-tabular focus:outline-none focus:border-[#174D3A] focus:bg-white"
                />
              </div>
            </div>

            {packageError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {packageError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer"
            >
              Dar entrada e notificar morador
            </button>
          </form>
        </section>

        {/* Package Inventory */}
        <section className="lg:col-span-7 space-y-4">
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['Todas', 'Aguardando', 'Retirada'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPackageFilter(t)}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  packageFilter === t
                    ? 'bg-[#174D3A] text-white'
                    : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={`bg-white rounded-2xl border border-[#E5EBE6] p-4 flex gap-3 ${
                  pkg.status === 'Aguardando'
                    ? 'flex-col sm:flex-row sm:items-center sm:justify-between'
                    : 'items-center justify-between'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-full bg-[#E8F3EC] text-[#174D3A] flex items-center justify-center shrink-0">
                    <VizinPackagesIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] text-[#202923] truncate">
                      {pkg.title}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 font-mono-tabular truncate">
                      Para {pkg.recipient} · Apto {pkg.apartment} · {pkg.pickupCode} ·{' '}
                      {pkg.arrivalLabel}
                    </p>
                  </div>
                </div>

                {pkg.status === 'Aguardando' ? (
                  <button
                    type="button"
                    onClick={() => {
                      confirmPackagePickup(pkg.id);
                      refetch();
                    }}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-[40px] px-3.5 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar retirada</span>
                  </button>
                ) : (
                  <span className="px-2.5 sm:px-3 py-1 rounded-lg bg-[#E8F3EC] text-[#174D3A] text-xs font-semibold whitespace-nowrap shrink-0">
                    Retirada
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
    );
}
