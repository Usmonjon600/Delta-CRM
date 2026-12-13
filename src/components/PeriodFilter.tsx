import { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Language } from '../i18n/translations';
import type { PeriodType } from '../types/dashboard';

interface PeriodFilterProps {
  period: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  selectedDate: string;
  onDateChange: (value: string) => void;
}

const MONTHS_BY_LANG: Record<Language, string[]> = {
  uz: [
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentabr',
    'Oktabr',
    'Noyabr',
    'Dekabr',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  ru: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
};

const LABELS_BY_LANG: Record<
  Language,
  {
    heading: string;
    subtitle: string;
    daily: string;
    monthly: string;
    yearly: string;
    yearSuffix: string;
  }
> = {
  uz: {
    heading: 'Moliyaviy ko‘rsatkichlar',
    subtitle: 'Tanlangan davr bo‘yicha kirim, chiqim va sof foyda holati',
    daily: 'Kunlik',
    monthly: 'Oylik',
    yearly: 'Yillik',
    yearSuffix: '-yil',
  },
  en: {
    heading: 'Financial Overview',
    subtitle: 'Income, expenses, and net profit for the selected period',
    daily: 'Daily',
    monthly: 'Monthly',
    yearly: 'Yearly',
    yearSuffix: '',
  },
  ru: {
    heading: 'Финансовые показатели',
    subtitle: 'Доходы, расходы и чистая прибыль за выбранный период',
    daily: 'Дневной',
    monthly: 'Месячный',
    yearly: 'Годовой',
    yearSuffix: ' г.',
  },
};

const YEAR_OPTIONS = ['2024', '2025', '2026'];

function formatLocalizedDay(dateStr: string, lang: Language): string {
  const [y, m, d] = dateStr.split('-');
  const monthIdx = Number(m) - 1;
  const monthName = MONTHS_BY_LANG[lang][monthIdx] ?? m;
  const dayNum = Number(d);
  if (lang === 'uz') return `${dayNum}-${monthName}, ${y}`;
  if (lang === 'en') return `${monthName} ${dayNum}, ${y}`;
  return `${dayNum} ${monthName} ${y}`;
}

export function PeriodFilter({
  period,
  onPeriodChange,
  selectedDate,
  onDateChange,
}: PeriodFilterProps) {
  const { language } = useLanguage();
  const labels = LABELS_BY_LANG[language];
  const months = MONTHS_BY_LANG[language];
  const dateInputRef = useRef<HTMLInputElement>(null);

  const periodOptions: { value: PeriodType; label: string }[] = [
    { value: 'daily', label: labels.daily },
    { value: 'monthly', label: labels.monthly },
    { value: 'yearly', label: labels.yearly },
  ];

  const [selectedYear = '2026', selectedMonth = '12'] = selectedDate.split('-');

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {labels.heading}
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">{labels.subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="tablist"
          aria-label="Davr filtri"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
        >
          {periodOptions.map((option) => {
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

        <div className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
          <Calendar className="h-4 w-4 shrink-0 text-emerald-600" />

          {period === 'daily' && (
            <button
              type="button"
              onClick={() => {
                const input = dateInputRef.current;
                if (!input) return;
                if (typeof input.showPicker === 'function') {
                  input.showPicker();
                } else {
                  input.focus();
                  input.click();
                }
              }}
              className="relative cursor-pointer bg-transparent text-sm font-medium text-slate-700 outline-none"
            >
              <span>{formatLocalizedDay(selectedDate, language)}</span>
              <input
                ref={dateInputRef}
                type="date"
                aria-label="Sanani tanlang"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
                tabIndex={-1}
              />
            </button>
          )}

          {period === 'monthly' && (
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Oyni tanlang"
                value={selectedMonth}
                onChange={(e) =>
                  onDateChange(`${selectedYear}-${e.target.value}`)
                }
                className="cursor-pointer bg-transparent text-sm font-medium text-slate-700 outline-none"
              >
                {months.map((mName, idx) => {
                  const mCode = String(idx + 1).padStart(2, '0');
                  return (
                    <option key={mCode} value={mCode}>
                      {mName}
                    </option>
                  );
                })}
              </select>
              <select
                aria-label="Yilni tanlang"
                value={selectedYear}
                onChange={(e) =>
                  onDateChange(`${e.target.value}-${selectedMonth}`)
                }
                className="cursor-pointer bg-transparent text-sm font-medium text-slate-700 outline-none"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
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
                  {y}
                  {labels.yearSuffix}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}
