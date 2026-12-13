import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Filter } from 'lucide-react';
import type {
  ServiceDirection,
  TransactionItem,
  TransactionType,
} from '../types/dashboard';
import { formatCurrency } from '../utils/formatters';

interface TransactionsTableProps {
  transactions: TransactionItem[];
  periodLabel: string;
}

type TypeFilter = 'all' | TransactionType;
type DirectionFilter = 'all' | ServiceDirection;

export function TransactionsTable({
  transactions,
  periodLabel,
}: TransactionsTableProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [directionFilter, setDirectionFilter] = useState<DirectionFilter>('all');

  const filtered = transactions.filter((item) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesDirection =
      directionFilter === 'all' || item.direction === directionFilter;
    return matchesType && matchesDirection;
  });

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Oxirgi tranzaksiyalar
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {periodLabel} davri bo‘yicha kirim va chiqim yozuvlari ({filtered.length} ta)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            Filtr:
          </span>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(
              [
                { value: 'all', label: 'Barchasi' },
                { value: 'income', label: 'Kirim' },
                { value: 'expense', label: 'Chiqim' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTypeFilter(opt.value)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  typeFilter === opt.value
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(
              [
                { value: 'all', label: 'Edu & Visa' },
                { value: 'Edu', label: 'Edu' },
                { value: 'Visa', label: 'Visa' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDirectionFilter(opt.value)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  directionFilter === opt.value
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-6 py-3.5">Sana</th>
              <th className="px-4 py-3.5">Turi</th>
              <th className="px-4 py-3.5">Yo‘nalish</th>
              <th className="px-4 py-3.5">Izoh</th>
              <th className="px-6 py-3.5 text-right">Summa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                  Tanlangan filtr bo‘yicha tranzaksiyalar topilmadi.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-500 tabular-nums">
                      {tx.date}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                            : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {isIncome ? 'Kirim' : 'Chiqim'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          tx.direction === 'Edu'
                            ? 'bg-emerald-100/70 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tx.direction}
                      </span>
                    </td>
                    <td className="min-w-[260px] px-4 py-4">
                      <p className="font-medium text-slate-800">{tx.description}</p>
                      {tx.category && (
                        <p className="mt-0.5 text-xs text-slate-400">{tx.category}</p>
                      )}
                    </td>
                    <td
                      className={`whitespace-nowrap px-6 py-4 text-right font-semibold tabular-nums ${
                        isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
