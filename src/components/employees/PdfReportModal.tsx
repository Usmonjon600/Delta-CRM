import { FileDown, Printer, X } from 'lucide-react';
import type { PeriodType } from '../../types/dashboard';
import type { EmployeeBalanceRecord } from '../../types/employees';
import { formatCurrency } from '../../utils/formatters';

interface PdfReportModalProps {
  title: string;
  period: PeriodType;
  records: EmployeeBalanceRecord[];
  onClose: () => void;
}

const PERIOD_NAME: Record<PeriodType, string> = {
  daily: 'Kunlik',
  monthly: 'Oylik',
  yearly: 'Yillik',
};

export function PdfReportModal({
  title,
  period,
  records,
  onClose,
}: PdfReportModalProps) {
  const totalProfit = records.reduce((s, r) => s + r.profitBrought, 0);
  const totalReceived = records.reduce((s, r) => s + r.moneyReceived, 0);
  const totalBalance = records.reduce((s, r) => s + r.currentBalance, 0);
  const totalLoan = records.reduce((s, r) => s + r.loanAmount, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <FileDown className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-500">
                DELTA Edu &amp; Visa · {PERIOD_NAME[period]} hisobot
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">Keltirgan foydasi</p>
              <p className="mt-1 text-sm font-bold text-emerald-700 tabular-nums">
                {formatCurrency(totalProfit)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">Olgan pullari</p>
              <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                {formatCurrency(totalReceived)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">Joriy balans</p>
              <p className="mt-1 text-sm font-bold text-emerald-700 tabular-nums">
                {formatCurrency(totalBalance)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">Qarz (Loan)</p>
              <p className="mt-1 text-sm font-bold text-rose-600 tabular-nums">
                {formatCurrency(totalLoan)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 uppercase">
                  <th className="px-4 py-3">Xodim</th>
                  <th className="px-4 py-3 text-right">Keltirgan foydasi</th>
                  <th className="px-4 py-3 text-right">Olgan pullari</th>
                  <th className="px-4 py-3 text-right">Joriy balans</th>
                  <th className="px-4 py-3 text-right">Qarz</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.employeeId}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{rec.employeeName}</p>
                      <p className="text-[11px] text-slate-500">
                        {rec.employeeCode} · {rec.role}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                      {formatCurrency(rec.profitBrought)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-800 tabular-nums">
                      {formatCurrency(rec.moneyReceived)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(rec.currentBalance)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-rose-600 tabular-nums">
                      {formatCurrency(rec.loanAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Yopish
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 shadow-xs hover:bg-amber-500"
            >
              <Printer className="h-4 w-4" />
              Chop etish / PDF saqlash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
