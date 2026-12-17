import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  X,
  XCircle,
} from 'lucide-react';
import {
  EMPLOYEES_STORAGE_KEY,
  EMPLOYEES_SYNC_EVENT,
  getEmployeesList,
} from '../../services/employeesService';
import {
  formatSpaceNumber,
  getTreasuryEntries,
  TREASURY_STORAGE_KEY,
  TREASURY_SYNC_EVENT,
  updateTreasuryEntryStatus,
  type TreasuryEntry,
} from '../../services/treasuryService';
import type { Employee } from '../../types/employees';

interface NotificationsRequestsTabProps {
  onStatusChanged?: (message: string) => void;
}

function resolveEmployeeInfo(
  employees: Employee[],
  id?: string,
  code?: string,
  fallbackName?: string
): { name: string; role?: string } {
  const byId = id ? employees.find((e) => e.id === id) : undefined;
  if (byId) return { name: byId.fullName, role: byId.role };

  const byCode = code ? employees.find((e) => e.code === code) : undefined;
  if (byCode) return { name: byCode.fullName, role: byCode.role };

  const byName = fallbackName
    ? employees.find(
        (e) => e.fullName.toLowerCase() === fallbackName.trim().toLowerCase()
      )
    : undefined;
  if (byName) return { name: byName.fullName, role: byName.role };

  if (
    fallbackName &&
    (fallbackName.trim().toLowerCase() === 'nilufar alimova' ||
      fallbackName.trim().toLowerCase() === 'kassir')
  ) {
    const activeCashier = employees.find((e) => e.role === 'CASHIER');
    if (activeCashier) {
      return { name: activeCashier.fullName, role: activeCashier.role };
    }
  }

  return { name: fallbackName || 'Kassir' };
}

export function NotificationsRequestsTab({
  onStatusChanged,
}: NotificationsRequestsTabProps) {
  const [entries, setEntries] = useState<TreasuryEntry[]>(getTreasuryEntries);
  const [employees, setEmployees] = useState<Employee[]>(getEmployeesList);
  const [approveTarget, setApproveTarget] = useState<TreasuryEntry | null>(
    null
  );
  const [rejectTarget, setRejectTarget] = useState<TreasuryEntry | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const syncEntries = () => setEntries(getTreasuryEntries());
    const syncEmployees = () => setEmployees(getEmployeesList());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === TREASURY_STORAGE_KEY || e.key === null) {
        syncEntries();
      }
      if (e.key === EMPLOYEES_STORAGE_KEY || e.key === null) {
        syncEmployees();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(TREASURY_SYNC_EVENT, syncEntries);
    window.addEventListener(EMPLOYEES_SYNC_EVENT, syncEmployees);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(TREASURY_SYNC_EVENT, syncEntries);
      window.removeEventListener(EMPLOYEES_SYNC_EVENT, syncEmployees);
    };
  }, []);

  useEffect(() => {
    if (!approveTarget && !rejectTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setApproveTarget(null);
        setRejectTarget(null);
        setRejectReason('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [approveTarget, rejectTarget]);

  const pendingEntries = entries.filter(
    (e) => (e.approvalStatus ?? 'APPROVED') === 'PENDING'
  );
  const processedEntries = entries.filter(
    (e) => (e.approvalStatus ?? 'APPROVED') !== 'PENDING'
  );

  const handleConfirmApprove = () => {
    if (!approveTarget) return;
    const updated = updateTreasuryEntryStatus(approveTarget.id, 'APPROVED');
    setEntries(updated);
    onStatusChanged?.(
      `${approveTarget.operationType} (${formatSpaceNumber(approveTarget.amount)} UZS) tasdiqlandi.`
    );
    setApproveTarget(null);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const updated = updateTreasuryEntryStatus(
      rejectTarget.id,
      'REJECTED',
      rejectReason
    );
    setEntries(updated);
    onStatusChanged?.(
      `${rejectTarget.operationType} (${formatSpaceNumber(rejectTarget.amount)} UZS) rad etildi.`
    );
    setRejectTarget(null);
    setRejectReason('');
  };

  const renderTypeBadge = (entry: TreasuryEntry) => {
    if (entry.type === 'income') {
      return (
        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
          <ArrowDownLeft className="h-3.5 w-3.5" />
          KIRIM
        </span>
      );
    }
    if (entry.type === 'transfer') {
      return (
        <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200/80">
          <ArrowLeftRight className="h-3.5 w-3.5" />
          O&apos;TKAZMA
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200/80">
        <ArrowUpRight className="h-3.5 w-3.5" />
        CHIQIM
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Pending Requests */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/80">
              <Bell className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                TASDIQLASH KUTILAYOTGAN SO&apos;ROVLAR
              </h2>
              <p className="text-xs text-slate-500">
                Kassirlar tomonidan qo&apos;lda kiritilgan kirim va chiqim
                so&apos;rovlari
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200/80">
            {pendingEntries.length} ta kutilmoqda
          </span>
        </div>

        {pendingEntries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            Hozircha tasdiqlash kutilayotgan so&apos;rovlar mavjud emas.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {pendingEntries.map((entry) => {
              const cashier = resolveEmployeeInfo(
                employees,
                entry.cashierId,
                entry.cashierCode,
                entry.cashierName
              );
              const hasRecipient = Boolean(
                entry.selectedEmployeeId || entry.selectedEmployeeName
              );
              const recipient = hasRecipient
                ? resolveEmployeeInfo(
                    employees,
                    entry.selectedEmployeeId,
                    undefined,
                    entry.selectedEmployeeName
                  )
                : null;

              return (
                <article
                  key={entry.id}
                  className="flex flex-col gap-4 rounded-2xl border border-amber-200/80 bg-amber-50/20 p-4 transition-all hover:border-emerald-300 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {renderTypeBadge(entry)}
                      <span className="text-sm font-bold text-slate-900">
                        {entry.operationType}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {entry.type === 'transfer'
                          ? 'Naqd -> Karta'
                          : entry.method === 'cash'
                            ? 'Naqd'
                            : 'Karta'}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-700">
                      <strong className="text-slate-500">Tavsif:</strong>{' '}
                      {entry.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>
                        <strong>Kassir:</strong> {cashier.name} · CASHIER
                      </span>
                      {recipient && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                            Kimga: {recipient.name}
                            {recipient.role ? ` (${recipient.role})` : ''}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {entry.date} {entry.time}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                    <p
                      className={`text-base font-extrabold tabular-nums ${
                        entry.type === 'income'
                          ? 'text-emerald-600'
                          : entry.type === 'transfer'
                            ? 'text-sky-600'
                            : 'text-rose-600'
                      }`}
                    >
                      {entry.type === 'income'
                        ? '+'
                        : entry.type === 'expense'
                          ? '-'
                          : ''}
                      {formatSpaceNumber(entry.amount)} UZS
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setApproveTarget(entry)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Tasdiqlash
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectTarget(entry)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Rad etish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Processed History */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <h3 className="mb-4 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
          KO&apos;RIB CHIQILGAN SO&apos;ROVLAR TARIXI ({processedEntries.length})
        </h3>

        {processedEntries.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            Hali ko&apos;rib chiqilgan so&apos;rovlar yo&apos;q.
          </p>
        ) : (
          <div className="space-y-2.5">
            {processedEntries.slice(0, 20).map((entry) => {
              const isApproved =
                (entry.approvalStatus ?? 'APPROVED') === 'APPROVED';
              const cashier = resolveEmployeeInfo(
                employees,
                entry.cashierId,
                entry.cashierCode,
                entry.cashierName
              );
              const hasRecipient = Boolean(
                entry.selectedEmployeeId || entry.selectedEmployeeName
              );
              const recipient = hasRecipient
                ? resolveEmployeeInfo(
                    employees,
                    entry.selectedEmployeeId,
                    undefined,
                    entry.selectedEmployeeName
                  )
                : null;

              return (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {renderTypeBadge(entry)}
                      <span className="font-bold text-slate-900">
                        {entry.operationType}
                      </span>
                      <span className="text-slate-500">
                        · Kassir: {cashier.name}
                      </span>
                      {recipient && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                          Kimga: {recipient.name}
                          {recipient.role ? ` (${recipient.role})` : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600">
                      {entry.description}
                      {entry.rejectReason && (
                        <span className="ml-2 text-rose-600">
                          (Sabab: {entry.rejectReason})
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      {formatSpaceNumber(entry.amount)} UZS
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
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
        )}
      </section>

      {/* Approve Confirmation Modal */}
      {approveTarget && (
        <div
          onClick={() => setApproveTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="h-1.5 w-full bg-emerald-600" />
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Aniq tasdiqlaysizmi?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                <p className="font-bold text-slate-900">
                  {approveTarget.operationType}
                </p>
                <p className="mt-1 text-slate-600">
                  {approveTarget.description}
                </p>
                <p className="mt-1.5 font-extrabold text-emerald-700">
                  {formatSpaceNumber(approveTarget.amount)} UZS
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setApproveTarget(null)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={handleConfirmApprove}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                >
                  Tasdiqlash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {rejectTarget && (
        <div
          onClick={() => {
            setRejectTarget(null);
            setRejectReason('');
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="h-1.5 w-full bg-rose-500" />
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80">
                  <AlertTriangle className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Aniq rad etasizmi?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                <p className="font-bold text-slate-900">
                  {rejectTarget.operationType}
                </p>
                <p className="mt-1 text-slate-600">
                  {rejectTarget.description}
                </p>
                <p className="mt-1.5 font-extrabold text-rose-600">
                  {formatSpaceNumber(rejectTarget.amount)} UZS
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Rad etish sababini yozing..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setRejectTarget(null);
                    setRejectReason('');
                  }}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="cursor-pointer rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700"
                >
                  Rad etish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
