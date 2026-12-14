import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import {
  formatSpaceNumber,
  type TreasurySummary,
} from '../../services/treasuryService';

interface CashierKpiCardsProps {
  summary: TreasurySummary;
}

export function CashierKpiCards({ summary }: CashierKpiCardsProps) {
  const cards = [
    {
      key: 'dailyIncome',
      title: 'KUNLIK TUSHUM',
      value: summary.dailyIncome,
      accentBorder: 'border-l-emerald-500',
      valueClass: 'text-slate-900',
      iconBg: 'bg-emerald-50 text-emerald-600',
      icon: ArrowDownLeft,
    },
    {
      key: 'netProfit',
      title: 'SOF FOYDA',
      value: summary.netProfit,
      accentBorder: 'border-l-emerald-600',
      valueClass: 'text-slate-900',
      iconBg: 'bg-emerald-50 text-emerald-700',
      icon: TrendingUp,
    },
    {
      key: 'dailyExpense',
      title: 'CHIQIM',
      value: summary.dailyExpense,
      accentBorder: 'border-l-rose-500',
      valueClass: 'text-slate-900',
      iconBg: 'bg-rose-50 text-rose-600',
      icon: ArrowUpRight,
    },
    {
      key: 'cashBalance',
      title: 'NAQD QOLDIQ',
      value: summary.cashBalance,
      accentBorder: 'border-l-emerald-500',
      valueClass: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
      icon: Banknote,
    },
    {
      key: 'cardBalance',
      title: 'KARTA HISOBI',
      value: summary.cardBalance,
      accentBorder: 'border-l-sky-500',
      valueClass: 'text-sky-600',
      iconBg: 'bg-sky-50 text-sky-600',
      icon: CreditCard,
    },
  ];

  return (
    <section
      aria-label="G'azna moliyaviy ko'rsatkichlari"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.key}
            className={`rounded-2xl border border-slate-200/80 border-l-4 bg-white p-5 shadow-2xs transition-all hover:shadow-md ${card.accentBorder}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                {card.title}
              </p>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <p
              className={`mt-3 text-2xl font-extrabold tracking-tight tabular-nums ${card.valueClass}`}
            >
              {formatSpaceNumber(card.value)}
            </p>
          </article>
        );
      })}
    </section>
  );
}
