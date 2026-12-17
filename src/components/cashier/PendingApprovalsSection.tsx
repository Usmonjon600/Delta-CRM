import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { formatUzs } from '../../services/clientsService';
import type { OperatorOrder } from '../../services/operatorService';
import type { TreasuryEntry } from '../../services/treasuryService';

interface PendingApprovalsSectionProps {
  orders: OperatorOrder[];
  treasuryEntries: TreasuryEntry[];
  onApprove: (orderId: string) => void;
  onReject: (orderId: string) => void;
}

export function PendingApprovalsSection({
  orders,
  treasuryEntries,
  onApprove,
  onReject,
}: PendingApprovalsSectionProps) {
  const pendingOrders = orders.filter((o) => o.approvalStatus === 'PENDING');
  const processedOrders = orders.filter((o) => o.approvalStatus !== 'PENDING');

  return (
    <div className="space-y-6">
      {/* Pending Approvals */}
      <section className="flex min-h-[380px] flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                KUTILAYOTGAN TASDIQLAR
              </h2>
              <p className="text-xs text-slate-500">
                Operatorlar yuborgan va kassa tasdig‘ini kutayotgan buyurtmalar
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200/80">
            {pendingOrders.length} ta kutilmoqda
          </span>
        </div>

        {pendingOrders.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-slate-400">
            Hozircha kutilayotgan tasdiqlar mavjud emas.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {pendingOrders.map((ord) => {
              const serviceSummary = ord.services
                .map(
                  (s) =>
                    `${s.name} (${s.category}${
                      s.mixedDetails ? ` — ${s.mixedDetails}` : ''
                    })`
                )
                .join(', ');

              return (
                <article
                  key={ord.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 transition-all hover:border-emerald-200 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                        #{ord.orderCode}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {serviceSummary}
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                        {ord.paymentMethod}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span>
                        <strong className="text-slate-400">OP:</strong>{' '}
                        {ord.operatorName}
                      </span>
                      <span>·</span>
                      <span>
                        <strong className="text-slate-400">CL:</strong>{' '}
                        {ord.clientName} ({ord.clientPhone})
                      </span>
                      <span>·</span>
                      <span className="text-slate-400">{ord.createdAt}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-base font-extrabold text-slate-900 tabular-nums">
                        {formatUzs(ord.totalAmount)}
                      </p>
                      <p className="text-xs font-bold text-emerald-600 tabular-nums">
                        PROFIT: {formatUzs(ord.profitAmount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onApprove(ord.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        TASDIQLASH
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(ord.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        RAD ETISH
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Processed History (Orders + Manual Treasury Entries) */}
      {(processedOrders.length > 0 || treasuryEntries.length > 0) && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <h3 className="border-b border-slate-100 pb-3 text-sm font-bold tracking-wide text-slate-900 uppercase">
            Qayta ishlangan operatsiyalar / Tarix (
            {processedOrders.length + treasuryEntries.length})
          </h3>
          <div className="mt-3 divide-y divide-slate-100">
            {treasuryEntries.slice(0, 10).map((entry) => {
              const isIncome = entry.type === 'income';
              const isTransfer = entry.type === 'transfer';
              const approval = entry.approvalStatus ?? 'APPROVED';
              return (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {entry.operationType}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {entry.description} ·{' '}
                      {entry.method === 'card' ? 'Karta' : 'Naqd'} ·{' '}
                      {entry.time ?? entry.date}
                      {entry.rejectReason ? ` · Sabab: ${entry.rejectReason}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <p
                      className={`font-bold tabular-nums ${
                        isIncome
                          ? 'text-emerald-600'
                          : isTransfer
                            ? 'text-sky-600'
                            : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '⇄ ' : '-'}
                      {formatUzs(entry.amount)}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        approval === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                          : approval === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                            : isIncome
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : isTransfer
                                ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                                : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                      }`}
                    >
                      {approval === 'PENDING'
                        ? 'KUTILMOQDA'
                        : approval === 'REJECTED'
                          ? 'RAD ETILDI'
                          : isIncome
                            ? 'KIRIM'
                            : isTransfer
                              ? "O'TKAZMA"
                              : 'CHIQIM'}
                    </span>
                  </div>
                </div>
              );
            })}

            {processedOrders.slice(0, 10).map((ord) => {
              const isApproved = ord.approvalStatus === 'APPROVED';
              return (
                <div
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      <span className="mr-2 font-mono text-slate-400">
                        #{ord.orderCode}
                      </span>
                      {ord.clientName} ·{' '}
                      <span className="text-slate-500">
                        {ord.services.map((s) => s.category).join(', ')}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      OP: {ord.operatorName} · {ord.paymentMethod} · {ord.createdAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-bold text-slate-900 tabular-nums">
                        {formatUzs(ord.totalAmount)}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-600 tabular-nums">
                        PROFIT: {formatUzs(ord.profitAmount)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isApproved
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                      }`}
                    >
                      {isApproved ? 'TASDIQLANDI' : 'RAD ETILDI'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
