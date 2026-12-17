import { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import type { OperatorOrder } from '../../services/operatorService';
import {
  formatSpaceNumber,
  getEntryTimestampMs,
  getOrderTimestampMs,
  getShiftCutoffMs,
  isApprovedTreasuryEntry,
  isInCurrentShift,
  type TreasuryEntry,
  type TreasurySummary,
} from '../../services/treasuryService';

interface DailyReportModalProps {
  summary: TreasurySummary;
  orders: OperatorOrder[];
  treasuryEntries: TreasuryEntry[];
  cashierName: string;
  onClose: () => void;
}

interface ReportRow {
  id: string;
  kind: 'income' | 'expense' | 'transfer';
  kindLabel: string;
  description: string;
  methodLabel: string;
  amount: number;
  time: string;
}

const COPY: Record<
  Language,
  {
    title: string;
    dateLabel: string;
    totalIncome: string;
    totalExpense: string;
    cashBalance: string;
    cardBalance: string;
    transactionsTitle: string;
    colType: string;
    colDesc: string;
    colMethod: string;
    colAmount: string;
    incomeBadge: string;
    expenseBadge: string;
    transferBadge: string;
    cashMethod: string;
    cardMethod: string;
    emptyRows: string;
    printBtn: string;
    closeBtn: string;
  }
> = {
  uz: {
    title: 'KUNLIK HISOBOT',
    dateLabel: 'Sana',
    totalIncome: 'Jami Kirim',
    totalExpense: 'Jami Chiqim',
    cashBalance: "Naqd Pul Qoldig'i",
    cardBalance: "Karta/Click Qoldig'i",
    transactionsTitle: 'KIRIM/XARAJATLAR (TRANZAKSIYALAR)',
    colType: 'Turi',
    colDesc: 'Tavsif',
    colMethod: 'Uslub',
    colAmount: 'Summa',
    incomeBadge: 'KIRIM',
    expenseBadge: 'CHIQIM',
    transferBadge: "O'TKAZMA",
    cashMethod: 'Naqd',
    cardMethod: 'Karta',
    emptyRows: 'Bugungi kun uchun tasdiqlangan kassa tranzaksiyalari yo‘q.',
    printBtn: 'Chop etish / PDF',
    closeBtn: 'Yopish',
  },
  en: {
    title: 'DAILY REPORT',
    dateLabel: 'Date',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    cashBalance: 'Cash Balance',
    cardBalance: 'Card/Click Balance',
    transactionsTitle: 'INCOME / EXPENSES (TRANSACTIONS)',
    colType: 'Type',
    colDesc: 'Description',
    colMethod: 'Method',
    colAmount: 'Amount',
    incomeBadge: 'INCOME',
    expenseBadge: 'EXPENSE',
    transferBadge: 'TRANSFER',
    cashMethod: 'Cash',
    cardMethod: 'Card',
    emptyRows: 'No approved cash register transactions for today.',
    printBtn: 'Print / PDF',
    closeBtn: 'Close',
  },
  ru: {
    title: 'ДНЕВНОЙ ОТЧЁТ',
    dateLabel: 'Дата',
    totalIncome: 'Общий приход',
    totalExpense: 'Общий расход',
    cashBalance: 'Остаток наличных',
    cardBalance: 'Остаток Карта/Click',
    transactionsTitle: 'ПРИХОДЫ / РАСХОДЫ (ТРАНЗАКЦИИ)',
    colType: 'Тип',
    colDesc: 'Описание',
    colMethod: 'Способ',
    colAmount: 'Сумма',
    incomeBadge: 'ПРИХОД',
    expenseBadge: 'РАСХОД',
    transferBadge: 'ПЕРЕВОД',
    cashMethod: 'Нал',
    cardMethod: 'Карта',
    emptyRows: 'За сегодня подтверждённых кассовых транзакций нет.',
    printBtn: 'Печать / PDF',
    closeBtn: 'Закрыть',
  },
};

function formatSummaryAmount(value: number): string {
  const num = Number(value) || 0;
  return `${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} UZS`;
}

export function DailyReportModal({
  summary,
  orders,
  treasuryEntries,
  onClose,
}: DailyReportModalProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  const [{ todayKey, cutoffMs }] = useState(() => ({
    todayKey: new Date().toISOString().slice(0, 10),
    cutoffMs: getShiftCutoffMs(),
  }));

  const orderRows: ReportRow[] = orders
    .filter(
      (o) =>
        o.approvalStatus === 'APPROVED' &&
        o.paymentMethod !== 'Qarzga' &&
        isInCurrentShift(
          o.createdDate,
          getOrderTimestampMs(o),
          todayKey,
          cutoffMs
        )
    )
    .map((o) => {
      const servicesSummary = o.services
        .map((s) => (s.mixedDetails ? `${s.category} (${s.mixedDetails})` : s.category))
        .filter(Boolean)
        .join(', ');
      return {
        id: `ord-${o.id}`,
        kind: 'income',
        kindLabel: c.incomeBadge,
        description: `${o.orderCode} · ${o.clientName}${
          servicesSummary ? ` (${servicesSummary})` : ''
        }`,
        methodLabel: o.paymentMethod === 'Naqd' ? c.cashMethod : c.cardMethod,
        amount: Number(o.totalAmount) || 0,
        time: o.createdAt || '',
      };
    });

  const entryRows: ReportRow[] = treasuryEntries
    .filter(
      (e) =>
        isApprovedTreasuryEntry(e) &&
        isInCurrentShift(e.date, getEntryTimestampMs(e), todayKey, cutoffMs)
    )
    .map((e) => {
      const kindLabel =
        e.type === 'income'
          ? c.incomeBadge
          : e.type === 'transfer'
            ? c.transferBadge
            : c.expenseBadge;
      return {
        id: `trs-${e.id}`,
        kind: e.type,
        kindLabel,
        description:
          e.description && e.description !== e.operationType
            ? `${e.operationType} — ${e.description}`
            : e.operationType,
        methodLabel:
          e.type === 'transfer'
            ? `${c.cashMethod} → ${c.cardMethod}`
            : e.method === 'cash'
              ? c.cashMethod
              : c.cardMethod,
        amount: Number(e.amount) || 0,
        time: e.time || '',
      };
    });

  const rows: ReportRow[] = [...entryRows, ...orderRows];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      data-daily-report-print="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs print:static print:inset-auto print:block print:bg-white print:p-0"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Top Toolbar (hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-600 uppercase">
            <span>{c.title}</span>
            <span>·</span>
            <span>{todayKey}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{c.printBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={c.closeBtn}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
              <span>{c.closeBtn}</span>
            </button>
          </div>
        </div>

        {/* Crisp White Paper Document Body (matches Image 2) */}
        <div
          data-daily-report-doc="true"
          className="flex-1 overflow-y-auto bg-white p-8 text-zinc-900 sm:p-10 print:overflow-visible print:p-6"
        >
          {/* Centered Document Header */}
          <div className="report-divider border-b-2 border-zinc-900 pb-5 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
              {c.title}
            </h2>
            <p className="mt-1.5 text-xs font-medium text-zinc-600">
              {c.dateLabel}: {todayKey} | DELTA Xizmatlar
            </p>
          </div>

          {/* Summary Box (Image 2 style) */}
          <div className="report-summary-box mt-6 rounded-sm border border-zinc-300 bg-zinc-100/90 px-5 py-4 text-sm text-zinc-900">
            <div className="space-y-1.5">
              <p>
                <strong className="font-bold">{c.totalIncome}:</strong>{' '}
                {formatSummaryAmount(summary.dailyIncome)}
              </p>
              <p>
                <strong className="font-bold">{c.totalExpense}:</strong>{' '}
                {formatSummaryAmount(summary.dailyExpense)}
              </p>
            </div>

            <div className="report-subdivider my-3 border-t border-zinc-400" />

            <div className="space-y-1.5">
              <p>
                <strong className="font-bold">{c.cashBalance}:</strong>{' '}
                {formatSummaryAmount(summary.cashBalance)}
              </p>
              <p>
                <strong className="font-bold">{c.cardBalance}:</strong>{' '}
                {formatSummaryAmount(summary.cardBalance)}
              </p>
            </div>
          </div>

          {/* Transactions Table (NO "O'QUV TO'LOVLARI" section) */}
          <div className="mt-8">
            <h3 className="mb-3 text-sm font-extrabold tracking-wide text-zinc-900 uppercase">
              {c.transactionsTitle}
            </h3>

            <div className="overflow-hidden border border-zinc-300">
              <table className="report-table w-full border-collapse text-left text-xs text-zinc-900">
                <thead>
                  <tr className="report-table-head border-b border-zinc-300 bg-zinc-100 text-xs font-bold text-zinc-900">
                    <th className="border-r border-zinc-300 px-3.5 py-2.5">
                      {c.colType}
                    </th>
                    <th className="border-r border-zinc-300 px-3.5 py-2.5">
                      {c.colDesc}
                    </th>
                    <th className="border-r border-zinc-300 px-3.5 py-2.5">
                      {c.colMethod}
                    </th>
                    <th className="px-3.5 py-2.5">{c.colAmount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-300 bg-white">
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-xs text-zinc-500"
                      >
                        {c.emptyRows}
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr key={row.id} className="bg-white">
                        <td className="border-r border-zinc-300 px-3.5 py-2.5 font-semibold whitespace-nowrap">
                          <span
                            data-kind={row.kind}
                            className={
                              row.kind === 'income'
                                ? 'text-emerald-700'
                                : row.kind === 'transfer'
                                  ? 'text-sky-700'
                                  : 'text-rose-700'
                            }
                          >
                            {row.kindLabel}
                          </span>
                        </td>
                        <td className="border-r border-zinc-300 px-3.5 py-2.5 text-zinc-900">
                          {row.description}
                        </td>
                        <td className="border-r border-zinc-300 px-3.5 py-2.5 whitespace-nowrap text-zinc-800">
                          {row.methodLabel}
                        </td>
                        <td className="px-3.5 py-2.5 font-medium whitespace-nowrap text-zinc-900">
                          {row.kind === 'expense' ? '-' : ''}
                          {formatSpaceNumber(row.amount)} UZS
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
