import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { DashboardKpis } from '../types/dashboard';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface KpiCardsProps {
  kpis: DashboardKpis;
}

export function KpiCards({ kpis }: KpiCardsProps) {
  const { income, expense, profit } = kpis;

  const cards = [
    {
      key: 'income',
      title: 'Kirim (Tushum)',
      amount: income.amount,
      changePercent: income.changePercent,
      previousLabel: income.previousLabel,
      subtitle: income.subtitle,
      icon: ArrowDownLeft,
      iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70',
      cardClass: 'border-slate-200/80 bg-white',
      amountClass: 'text-slate-900',
      positiveIsGood: true,
      badge: null as string | null,
    },
    {
      key: 'expense',
      title: 'Chiqim',
      amount: expense.amount,
      changePercent: expense.changePercent,
      previousLabel: expense.previousLabel,
      subtitle: expense.subtitle,
      icon: ArrowUpRight,
      iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70',
      cardClass: 'border-slate-200/80 bg-white',
      amountClass: 'text-slate-900',
      positiveIsGood: false,
      badge: null as string | null,
    },
    {
      key: 'profit',
      title: 'Foyda',
      amount: profit.amount,
      changePercent: profit.changePercent,
      previousLabel: profit.previousLabel,
      subtitle: profit.subtitle,
      icon: Wallet,
      iconBg: 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/20',
      cardClass:
        'border-emerald-200/90 bg-gradient-to-br from-white via-white to-emerald-50/50',
      amountClass: 'text-emerald-700',
      positiveIsGood: true,
      badge: `Marja: ${formatPercent(profit.marginPercent, { signed: false })}`,
    },
  ];

  return (
    <section
      aria-label="Asosiy moliyaviy ko'rsatkichlar"
      className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isUp = card.changePercent >= 0;
        const isGood = card.positiveIsGood ? isUp : !isUp;
        const TrendIcon = isUp ? TrendingUp : TrendingDown;

        return (
          <article
            key={card.key}
            className={`rounded-2xl border p-6 shadow-2xs transition-all hover:shadow-md ${card.cardClass}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                <p
                  className={`mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-[1.65rem] ${card.amountClass}`}
                >
                  {formatCurrency(card.amount)}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-500">{card.subtitle}</p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
              <div className="flex items-center gap-1.5 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                    isGood
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  <TrendIcon className="h-3.5 w-3.5" />
                  {formatPercent(card.changePercent)}
                </span>
                <span className="text-slate-500">{card.previousLabel}</span>
              </div>

              {card.badge && (
                <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {card.badge}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
