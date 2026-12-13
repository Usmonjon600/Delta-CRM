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
  onPayEmployee: (employeeId: string, amount: number) => void;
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
  const [pdfModal, setPdfModal] = useState<{
    title: string;
    records: EmployeeBalanceRecord[];
  } | null>(null);

  const handlePaySubmit = (employeeId: string) => {
    const raw = payInputs[employeeId] ?? '';
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount <= 0) return;
    onPayEmployee(employeeId, amount);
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
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3.5">Xodim</th>
                <th className="px-4 py-3.5 text-right">Keltirgan foydasi</th>
                <th className="px-4 py-3.5 text-right">Olgan pullari</th>
                <th className="px-4 py-3.5 text-right">Joriy balans</th>
                <th className="px-4 py-3.5 text-right">Qarz (Loan)</th>
                <th className="px-4 py-3.5 text-center">Hisobot</th>
                <th className="px-4 py-3.5 text-right">Asosiy maosh</th>
                <th className="px-4 py-3.5 text-center">Bonus / XP</th>
                <th className="px-5 py-3.5 text-right">Payroll Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((rec) => (
                <tr
                  key={rec.employeeId}
                  className="transition-colors hover:bg-emerald-50/20"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-semibold text-slate-900">
                      {rec.employeeName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {rec.role} · <span className="font-mono">{rec.employeeCode}</span>
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    <p className="font-bold text-emerald-700 tabular-nums">
                      {formatCurrency(rec.profitBrought)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                      Aylanma: {formatCurrency(rec.turnover, { compact: true })}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-slate-800 tabular-nums">
                    {formatCurrency(rec.moneyReceived)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-emerald-700 tabular-nums">
                    {formatCurrency(rec.currentBalance)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                    {rec.loanAmount > 0 ? (
                      <span className="font-semibold text-rose-600">
                        {formatCurrency(rec.loanAmount)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">0 so‘m</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setPdfModal({
                          title: `${rec.employeeName} — Hisobot`,
                          records: [rec],
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-200"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      PDF
                    </button>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-right text-xs font-medium text-slate-600 tabular-nums">
                    {formatCurrency(rec.baseSalary)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {rec.bonusXp} XP
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="hidden rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 xl:inline-block">
                        Balansdan
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={50000}
                        placeholder="Summa"
                        value={payInputs[rec.employeeId] ?? ''}
                        onChange={(e) =>
                          setPayInputs((prev) => ({
                            ...prev,
                            [rec.employeeId]: e.target.value,
                          }))
                        }
                        className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handlePaySubmit(rec.employeeId)}
                        className="cursor-pointer rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                      >
                        TO‘LASH
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
