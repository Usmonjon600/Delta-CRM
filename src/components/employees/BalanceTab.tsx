import { useState } from 'react';
import { FileDown, FileText } from 'lucide-react';
import type { PeriodType } from '../../types/dashboard';
import type { EmployeeBalanceRecord } from '../../types/employees';
import { formatCurrency } from '../../utils/formatters';
import { PdfReportModal } from './PdfReportModal';

interface BalanceTabProps {
  period: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  records: EmployeeBalanceRecord[];
  onPayEmployee: (
    employeeId: string,
    amount: number,
    mode: 'balance' | 'loan'
  ) => void;
}

const PERIOD_BUTTONS: { value: PeriodType; label: string }[] = [
  { value: 'daily', label: 'Kunlik' },
  { value: 'monthly', label: 'Oylik' },
  { value: 'yearly', label: 'Yillik' },
];

export function BalanceTab({
  period,
  onPeriodChange,
  records,
  onPayEmployee,
}: BalanceTabProps) {
  const [payInputs, setPayInputs] = useState<Record<string, string>>({});
  const [payModes, setPayModes] = useState<Record<string, 'balance' | 'loan'>>(
    {}
  );
  const [pdfModal, setPdfModal] = useState<{
    title: string;
    records: EmployeeBalanceRecord[];
  } | null>(null);

  const handlePaySubmit = (employeeId: string) => {
    const raw = payInputs[employeeId] ?? '';
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const mode = payModes[employeeId] ?? 'balance';
    onPayEmployee(employeeId, amount, mode);
    setPayInputs((prev) => ({ ...prev, [employeeId]: '' }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Balans davr filtri"
          className="inline-flex w-fit rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
        >
          {PERIOD_BUTTONS.map((btn) => {
            const isActive = period === btn.value;
            return (
              <button
                key={btn.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onPeriodChange(btn.value)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            setPdfModal({
              title: 'Barcha xodimlar balans hisoboti',
              records,
            })
          }
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold tracking-wide text-slate-900 uppercase shadow-xs transition-colors hover:bg-amber-500"
        >
          <FileDown className="h-4 w-4" />
          BALANSLAR PDF HISOBOTI
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <table className="w-full table-auto border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/90 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-2.5 py-3">Xodim</th>
              <th className="px-2 py-3 text-right">Keltirgan foydasi</th>
              <th className="px-2 py-3 text-right">Olgan pullari</th>
              <th className="px-2 py-3 text-right">Joriy balans</th>
              <th className="px-2 py-3 text-right">Qarz (Loan)</th>
              <th className="px-1.5 py-3 text-center">Hisobot</th>
              <th className="px-2 py-3 text-right">Asosiy maosh</th>
              <th className="px-1.5 py-3 text-center">Bonus/XP</th>
              <th className="px-2.5 py-3 text-right">To‘lov / Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-500">
                  Xodimlar ro‘yxati bo‘sh.
                </td>
              </tr>
            ) : (
              records.map((rec) => (
                <tr
                  key={rec.employeeId}
                  className="transition-colors hover:bg-emerald-50/20"
                >
                  <td className="px-2.5 py-3">
                    <p className="truncate font-semibold text-slate-900">
                      {rec.employeeName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {rec.role} · <span className="font-mono">{rec.employeeCode}</span>
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-2 py-3 text-right">
                    <p className="font-bold text-emerald-700 tabular-nums">
                      {formatCurrency(rec.profitBrought)}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                      Ayl: {formatCurrency(rec.turnover, { compact: true })}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-2 py-3 text-right font-semibold text-slate-800 tabular-nums">
                    {formatCurrency(rec.moneyReceived)}
                  </td>

                  <td
                    className={`whitespace-nowrap px-2 py-3 text-right font-bold tabular-nums ${
                      rec.currentBalance < 0
                        ? 'text-rose-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {formatCurrency(rec.currentBalance)}
                  </td>

                  <td className="whitespace-nowrap px-2 py-3 text-right tabular-nums">
                    {rec.loanAmount > 0 ? (
                      <span className="font-semibold text-rose-600">
                        {formatCurrency(rec.loanAmount)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">0 so‘m</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-1.5 py-3 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setPdfModal({
                          title: `${rec.employeeName} — Hisobot`,
                          records: [rec],
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-200"
                    >
                      <FileText className="h-3 w-3" />
                      PDF
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-2 py-3 text-right text-[11px] font-medium text-slate-600 tabular-nums">
                    {rec.salaryType === 'fixed'
                      ? formatCurrency(rec.salaryValue)
                      : `${rec.salaryValue}%`}
                  </td>

                  <td className="whitespace-nowrap px-1.5 py-3 text-center">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {rec.bonusXp} XP
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-2 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <select
                        value={payModes[rec.employeeId] ?? 'balance'}
                        onChange={(e) =>
                          setPayModes((prev) => ({
                            ...prev,
                            [rec.employeeId]: e.target.value as
                              | 'balance'
                              | 'loan',
                          }))
                        }
                        aria-label="To'lov turi"
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-semibold text-slate-700 outline-none focus:border-emerald-500"
                      >
                        <option value="balance">Balansdan</option>
                        <option value="loan">Qarz qilib</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        placeholder="Summa"
                        title="To'lov summasi"
                        value={payInputs[rec.employeeId] ?? ''}
                        onChange={(e) =>
                          setPayInputs((prev) => ({
                            ...prev,
                            [rec.employeeId]: e.target.value,
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-200 px-1.5 py-1 text-[11px] text-slate-800 outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handlePaySubmit(rec.employeeId)}
                        className="cursor-pointer rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700"
                      >
                        TO‘LASH
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pdfModal && (
        <PdfReportModal
          title={pdfModal.title}
          period={period}
          records={pdfModal.records}
          onClose={() => setPdfModal(null)}
        />
      )}
    </div>
  );
}
