import { Calendar } from 'lucide-react';
import type { PeriodType } from '../types/dashboard';

interface PeriodFilterProps {
  period: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  selectedDate: string;
  onDateChange: (value: string) => void;
}

const PERIOD_OPTIONS: { value: PeriodType; label: string }[] = [
  { value: 'daily', label: 'Kunlik' },
  { value: 'monthly', label: 'Oylik' },
  { value: 'yearly', label: 'Yillik' },
];

const YEAR_OPTIONS = ['2024', '2025', '2026'];

export function PeriodFilter({
  period,
  onPeriodChange,
  selectedDate,
  onDateChange,
}: PeriodFilterProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Moliyaviy ko‘rsatkichlar
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Tanlangan davr bo‘yicha kirim, chiqim va sof foyda holati
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="tablist"
          aria-label="Davr filtri"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
        >
          {PERIOD_OPTIONS.map((option) => {
            const isActive = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onPeriodChange(option.value)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
          <Calendar className="h-4 w-4 text-emerald-600" />
          {period === 'daily' && (
            <input
              type="date"
              aria-label="Sanani tanlang"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none"
            />
          )}
          {period === 'monthly' && (
            <input
              type="month"
              aria-label="Oyni tanlang"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none"
            />
          )}
          {period === 'yearly' && (
            <select
              aria-label="Yilni tanlang"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="cursor-pointer bg-transparent pr-1 text-sm font-medium text-slate-700 outline-none"
            >
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}-yil
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}
