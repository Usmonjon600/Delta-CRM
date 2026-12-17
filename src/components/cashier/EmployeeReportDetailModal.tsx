import { FileDown, User, X } from 'lucide-react';
import {
  downloadEmployeeReportPdf,
  type EmployeeReportRow,
} from '../../services/cashierReportsService';
import { formatSpaceNumber } from '../../services/treasuryService';

interface EmployeeReportDetailModalProps {
  row: EmployeeReportRow;
  onClose: () => void;
}

export function EmployeeReportDetailModal({
  row,
  onClose,
}: EmployeeReportDetailModalProps) {
  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-[95vw] max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-emerald-600" />

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {row.employee.fullName}
              </h3>
              <p className="text-xs font-medium text-slate-500">
                {row.employee.role} · ID: {row.employee.code}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadEmployeeReportPdf(row)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Summary Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
              <p className="text-[11px] font-bold text-slate-500 uppercase">
                Ishlar soni
              </p>
              <p className="mt-1 text-base font-extrabold text-slate-900">
                {row.worksCount} ta
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="text-[11px] font-bold text-emerald-700 uppercase">
                Keltirgan daromadi
              </p>
              <p className="mt-1 text-base font-extrabold text-emerald-700">
                {formatSpaceNumber(row.generatedProfit)} UZS
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <p className="text-[11px] font-bold text-amber-700 uppercase">
                Olgan pullari
              </p>
              <p className="mt-1 text-base font-extrabold text-amber-700">
                {formatSpaceNumber(row.receivedMoney)} UZS
              </p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
              <p className="text-[11px] font-bold text-sky-700 uppercase">
                Sof natija
              </p>
              <p className="mt-1 text-base font-extrabold text-sky-800">
                {formatSpaceNumber(row.netResult)} UZS
              </p>
            </div>
          </div>

          {/* Related Orders */}
          <div>
            <h4 className="mb-2 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
              Buyurtmalar / Xizmatlar ({row.relatedOrders.length})
            </h4>
            {row.relatedOrders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                Tanlangan davrda buyurtmalar topilmadi.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="px-3.5 py-2.5 whitespace-nowrap">Kod</th>
                      <th className="px-3.5 py-2.5">Mijoz / Xizmat</th>
                      <th className="px-3.5 py-2.5 whitespace-nowrap">Sana</th>
                      <th className="px-3.5 py-2.5 text-right whitespace-nowrap">Summa</th>
                      <th className="px-3.5 py-2.5 text-right whitespace-nowrap">Foyda</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {row.relatedOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="px-3.5 py-2.5 font-mono font-bold whitespace-nowrap text-slate-700">
                          #{ord.orderCode}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-800">
                          <span className="font-semibold">{ord.clientName}</span>
                          {' · '}
                          {ord.services.map((s, idx) => {
                            const note = s.mixedDetails?.trim();
                            return (
                              <span key={s.id ?? idx}>
                                {idx > 0 && ', '}
                                <span>{s.category}</span>
                                {note && (
                                  <span className="ml-1.5 inline-flex rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                                    — {note}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap text-slate-500">
                          {ord.createdDate} {ord.createdAt}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold whitespace-nowrap text-slate-900">
                          {formatSpaceNumber(ord.totalAmount)} UZS
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold whitespace-nowrap text-emerald-600">
                          +{formatSpaceNumber(ord.profitAmount)} UZS
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Related Cash Entries */}
          <div>
            <h4 className="mb-2 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
              Kassa amallari ({row.relatedEntries.length})
            </h4>
            {row.relatedEntries.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                Tanlangan davrda kassa amallari topilmadi.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="px-3 py-2">Operatsiya</th>
                      <th className="px-3 py-2">Tavsif</th>
                      <th className="px-3 py-2">Sana</th>
                      <th className="px-3 py-2 text-right">Summa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {row.relatedEntries.map((ent) => (
                      <tr key={ent.id}>
                        <td className="px-3 py-2 font-semibold text-slate-800">
                          {ent.operationType}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {ent.description}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-500">
                          {ent.date} {ent.time}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-bold whitespace-nowrap ${
                            ent.type === 'income'
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {ent.type === 'income' ? '+' : '-'}
                          {formatSpaceNumber(ent.amount)} UZS
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
