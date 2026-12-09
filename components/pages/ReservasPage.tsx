'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import {
  VizinBarbecueIcon,
  VizinCourtIcon,
  VizinGourmetIcon,
  VizinPartyHallIcon,
} from '@/components/icons/src';
import { useVizinSupabase } from '@/lib/vizin-supabase-context';
import { ShiftOption, SpaceId } from '@/lib/vizin-types';

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export function ReservasPage() {
  const {
    reservations,
    createReservation,
    cancelReservation,
    showToast,
    refetch,
    user,
  } = useVizinSupabase();

  const [selectedSpace, setSelectedSpace] = useState<SpaceId>('salao');
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // Dezembro 2026 (0-indexed)
  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [selectedShift, setSelectedShift] = useState<ShiftOption>('Tarde');
  const [loading, setLoading] = useState(false);

  const spaceIconMap: Record<SpaceId, React.ComponentType<{ className?: string }>> = {
    salao: VizinPartyHallIcon,
    churrasqueira: VizinBarbecueIcon,
    quadra: VizinCourtIcon,
    gourmet: VizinGourmetIcon,
  };

  // Data mínima permitida (hoje)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build Monday-first calendar cells
  const calendarDays = useMemo(() => {
    const firstDayJs = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    const offset = (firstDayJs + 6) % 7; // 0=Mon..6=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const reservedDaysSet = useMemo(() => {
    return new Set(
      reservations
        .filter(
          (r) =>
            r.spaceId === selectedSpace &&
            r.year === viewYear &&
            r.month === viewMonth
        )
        .map((r) => r.day)
    );
  }, [reservations, selectedSpace, viewYear, viewMonth]);

  const ownReservations = reservations.filter((r) => r.isOwn);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  // Verificar se um dia está no passado
  const isPastDay = (day: number) => {
    const checkDate = new Date(viewYear, viewMonth, day);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const handleConfirm = async () => {
    // Validar data não passada
    if (isPastDay(selectedDay)) {
      showToast('Não é possível reservar para datas passadas.');
      return;
    }

    // Validar que o dia não está reservado para este espaço
    if (reservedDaysSet.has(selectedDay)) {
      showToast('Este dia já está reservado para este espaço.');
      return;
    }

    setLoading(true);
    try {
      const result = await createReservation({
        spaceId: selectedSpace,
        year: viewYear,
        month: viewMonth + 1, // O serviço espera mês 1-12
        day: selectedDay,
        shift: selectedShift,
      });
      if (result.ok) {
        refetch();
        showToast('Reserva confirmada com sucesso.');
      } else {
        showToast(result.error || 'Erro ao confirmar reserva.');
      }
    } catch {
      showToast('Erro ao confirmar reserva. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const currentSpaceInfo = SPACES.find((s) => s.id === selectedSpace);

  return (
    <div className="space-y-5 sm:space-y-6">
      <header>
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#202923] leading-tight">
          Reservas
        </h1>
        <p className="mt-1 text-sm text-[#78847C]">
          Escolha o espaço, o dia e o horário.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Column: Space Selection + My Reservations */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {SPACES.map((space) => {
              const Icon = spaceIconMap[space.id];
              const isSelected = selectedSpace === space.id;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => setSelectedSpace(space.id)}
                  className={`min-w-0 text-left rounded-2xl p-3.5 sm:p-4 border transition-all cursor-pointer min-h-[108px] sm:min-h-[96px] flex flex-col items-start sm:flex-row sm:items-center gap-2.5 sm:gap-3 ${
                    isSelected
                      ? 'bg-[#E8F3EC] border-[#35A879] ring-1 ring-[#35A879]/30'
                      : 'bg-white border-[#E5EBE6] hover:border-[#35A879]/60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-white text-[#174D3A]'
                        : 'bg-[#E8F3EC] text-[#174D3A]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 w-full">
                    <p className="font-semibold text-sm text-[#202923] leading-snug">
                      {space.name}
                    </p>
                    <p className="text-xs text-[#78847C] mt-0.5 sm:mt-1 leading-tight">
                      {space.capacity}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {currentSpaceInfo && (
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-4">
              <p className="text-xs font-semibold text-[#174D3A]">
                Regras — {currentSpaceInfo.name}
              </p>
              <p className="mt-1 text-xs text-[#78847C] leading-relaxed">
                {currentSpaceInfo.rules}
              </p>
            </div>
          )}

          {ownReservations.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#202923]">
                Minhas reservas confirmadas
              </h2>
              {ownReservations.map((res) => (
                <div
                  key={res.id}
                  className="bg-white rounded-2xl border border-[#E5EBE6] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[#202923] truncate">
                      {res.spaceName}
                    </p>
                    <p className="text-xs text-[#78847C] font-mono-tabular mt-0.5 truncate">
                      {res.day} de {MONTH_NAMES[res.month]} · {res.shift}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cancelReservation(res.id)}
                    aria-label={`Cancelar reserva ${res.spaceName}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#78847C] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Right Column: Interactive Calendar + Shift + Confirm */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E5EBE6] p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <h2 className="font-display text-lg font-bold text-[#202923]">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Mês anterior"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#202923] hover:bg-[#F7F9F7] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Próximo mês"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#202923] hover:bg-[#F7F9F7] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {WEEKDAYS.map((wd, idx) => (
                <span
                  key={idx}
                  className="text-xs font-semibold text-[#78847C] py-1"
                >
                  {wd}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center">
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-11" />;
                }
                const isReserved = reservedDaysSet.has(day);
                const isPast = isPastDay(day);
                const isSelected = selectedDay === day && !isReserved && !isPast;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      if (isPast) {
                        showToast('Não é possível reservar para datas passadas.');
                        return;
                      }
                      if (isReserved) {
                        showToast('Este dia já está reservado.');
                        return;
                      }
                      setSelectedDay(day);
                    }}
                    disabled={isPast}
                    className={`h-11 rounded-xl font-mono-tabular text-sm font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#174D3A] text-white'
                        : isReserved
                          ? 'bg-[#E8F3EC] text-[#174D3A]/80 hover:bg-[#E8F3EC]'
                          : isPast
                            ? 'bg-[#F7F9F7] text-[#B4B4B4] cursor-not-allowed'
                            : 'text-[#202923] hover:bg-[#F7F9F7]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[#78847C]">
              Dias em verde claro já estão reservados. Dias cinza são passados.
            </p>
          </div>

          {/* Shift Selector */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#202923]">
              Horário — {selectedDay} de {MONTH_NAMES[viewMonth].toLowerCase()}
            </h3>
            <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-2.5">
              {(['Manhã', 'Tarde', 'Noite'] as ShiftOption[]).map((shift) => {
                const active = selectedShift === shift;
                return (
                  <button
                    key={shift}
                    type="button"
                    onClick={() => setSelectedShift(shift)}
                    className={`min-h-[44px] px-3 sm:px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#174D3A] text-white'
                        : 'bg-white border border-[#E5EBE6] text-[#78847C] hover:text-[#202923]'
                    }`}
                  >
                    {shift}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="w-full h-12 rounded-xl bg-[#174D3A] hover:bg-[#103629] text-white font-semibold text-[15px] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Processando...' : 'Confirmar reserva'}
          </button>
        </div>
      </div>
    </div>
  );
}

const SPACES = [
  {
    id: 'salao' as SpaceId,
    name: 'Salão de festas',
    capacity: 'Até 80 pessoas',
    rules: 'Som permitido até 22h. Entrega das chaves na portaria.',
  },
  {
    id: 'churrasqueira' as SpaceId,
    name: 'Churrasqueira',
    capacity: 'Até 20 pessoas',
    rules: 'Inclui grelha, freezer e pia de apoio.',
  },
  {
    id: 'quadra' as SpaceId,
    name: 'Quadra',
    capacity: 'Poliesportiva',
    rules: 'Uso obrigatório de tênis adequado ao piso.',
  },
  {
    id: 'gourmet' as SpaceId,
    name: 'Espaço gourmet',
    capacity: 'Até 30 pessoas',
    rules: 'Cozinha equipada com cooktop, forno e cervejeira.',
  },
];
