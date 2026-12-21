import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import type { PeriodType } from '../../types/dashboard';
import type { EmployeeBalanceRecord } from '../../types/employees';
import { formatCurrency } from '../../utils/formatters';
import { getAuthSession } from '../../services/authService';
import { getEmployeesList } from '../../services/employeesService';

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

function formatPrintedDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function PdfReportModal({
  title,
  period,
  records,
  onClose,
}: PdfReportModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const employeesById = useMemo(() => {
    const map = new Map<string, { login?: string }>();
    for (const emp of getEmployeesList()) {
      map.set(emp.id, { login: emp.login });
    }
    return map;
  }, []);

  const adminName = getAuthSession()?.fullName || 'Admin';
  const [printedAt] = useState(() => formatPrintedDateTime(new Date()));

  const totalProfit = records.reduce((s, r) => s + r.profitBrought, 0);
  const totalTurnover = records.reduce((s, r) => s + r.turnover, 0);
  const totalReceived = records.reduce((s, r) => s + r.moneyReceived, 0);
  const totalBalance = records.reduce((s, r) => s + r.currentBalance, 0);
  const totalLoan = records.reduce((s, r) => s + r.loanAmount, 0);

  const content = (
    <div
      data-balance-pdf-root="true"
      className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-slate-200/90"
    >
      {/* Top dark action bar (hidden when printing) */}
      <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-white shadow-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Orqaga
          </button>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white sm:text-base">
              Xodimlar Balanslari va Moliyaviy PDF Hisoboti
            </h2>
            <p className="text-[11px] text-slate-400">
              {title} · {PERIOD_NAME[period]} davr
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 shadow-xs transition-colors hover:bg-amber-500 sm:text-sm"
        >
          <Printer className="h-4 w-4" />
          Chop etish / PDF saqlash
        </button>
      </div>

      {/* Printable white paper sheet */}
      <div className="flex-1 px-3 py-5 sm:px-6 sm:py-8">
        <div
          data-balance-pdf-print="true"
          data-light-surface="true"
          className="mx-auto w-full max-w-[1280px] rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xl sm:p-8"
        >
          {/* Report header */}
          <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-black text-white">
                  D
                </span>
                <span className="text-xl font-black tracking-tight text-slate-900">
                  DELTA <span className="text-emerald-600">Xizmatlar</span>
                </span>
              </div>
              <h1 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Xodimlar Balanslari va Moliyaviy PDF Hisoboti
              </h1>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Hisobot turi: <span className="font-bold text-slate-700">{title}</span> · Davr:{' '}
                <span className="font-bold text-emerald-700">{PERIOD_NAME[period]}</span>
              </p>
            </div>

            <div className="space-y-1 text-left text-xs text-slate-600 sm:text-right">
              <p>
                Chiqarilgan sana:{' '}
                <span className="font-bold text-slate-900 tabular-nums">{printedAt}</span>
              </p>
              <p>
                Mas&apos;ul admin:{' '}
                <span className="font-bold text-slate-900">{adminName}</span>
              </p>
            </div>
          </div>

          {/* 5 KPI Summary Cards */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                JAMI XODIMLAR
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-slate-900 tabular-nums">
                {records.length} ta
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                KELTIRGAN JAMI SOF FOYDA
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-emerald-700 tabular-nums">
                {formatCurrency(totalProfit)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                JAMI OLGAN PULLARI
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-slate-900 tabular-nums">
                {formatCurrency(totalReceived)}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                totalBalance < 0
                  ? 'border-rose-200 bg-rose-50/60'
                  : 'border-emerald-200 bg-emerald-50/60'
              }`}
            >
              <p
                className={`text-[10px] font-bold tracking-wider uppercase ${
                  totalBalance < 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                JAMI JORIY BALANS
              </p>
              <p
                className={`mt-1.5 text-lg font-extrabold tabular-nums ${
                  totalBalance < 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {formatCurrency(totalBalance)}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 sm:col-span-1">
              <p className="text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                JAMI QARZLAR (LOAN)
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-rose-600 tabular-nums">
                {formatCurrency(totalLoan)}
              </p>
            </div>
          </div>

          {/* Full-width Balance Table */}
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-[10px] font-bold tracking-wider text-slate-700 uppercase">
                  <th className="px-3 py-3 text-center">#</th>
                  <th className="px-3 py-3">XODIM F.I.SH.</th>
                  <th className="px-3 py-3">LAVOZIMI</th>
                  <th className="px-3 py-3 text-right">ASOSIY MAOSH</th>
                  <th className="px-3 py-3 text-right">KELTIRGAN FOYDASI (UZS)</th>
                  <th className="px-3 py-3 text-right">OLGAN PULLARI (UZS)</th>
                  <th className="px-3 py-3 text-right">JORIY BALANS (UZS)</th>
                  <th className="px-3 py-3 text-right">QARZ (UZS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-sm text-slate-500">
                      Hisobot uchun ma&apos;lumot topilmadi.
                    </td>
                  </tr>
                ) : (
                  records.map((rec, idx) => {
                    const login = employeesById.get(rec.employeeId)?.login;
                    return (
                      <tr key={rec.employeeId} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 text-center font-semibold text-slate-500 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-bold text-slate-900">{rec.employeeName}</p>
                          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                            {rec.employeeCode}
                            {login ? ` · ${login}` : ''}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {rec.role}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-medium text-slate-700 tabular-nums">
                          {rec.salaryType === 'fixed'
                            ? formatCurrency(rec.salaryValue)
                            : `${rec.salaryValue}%`}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">
                          <p className="font-bold text-emerald-700">
                            {formatCurrency(rec.profitBrought)}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            Ayl: {formatCurrency(rec.turnover)}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(rec.moneyReceived)}
                        </td>
                        <td
                          className={`whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums ${
                            rec.currentBalance < 0 ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          {formatCurrency(rec.currentBalance)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-rose-600 tabular-nums">
                          {formatCurrency(rec.loanAmount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {records.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-slate-300 bg-slate-100/90 font-bold text-slate-900">
                    <td colSpan={4} className="px-3 py-3 text-right text-xs uppercase">
                      JAMI YIG&apos;INDI:
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-emerald-700 tabular-nums">
                      <p>{formatCurrency(totalProfit)}</p>
                      <p className="text-[10px] font-medium text-slate-500">
                        Ayl: {formatCurrency(totalTurnover)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-slate-900 tabular-nums">
                      {formatCurrency(totalReceived)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3 text-right tabular-nums ${
                        totalBalance < 0 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {formatCurrency(totalBalance)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-rose-600 tabular-nums">
                      {formatCurrency(totalLoan)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-[11px] text-slate-500">
            <span>DELTA Xizmatlar · Moliyaviy balans hisoboti</span>
            <span>Sana: {printedAt}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
