import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  FilterX,
  Pencil,
  Printer,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import { getPeriodDateRange, type ReportPeriodPreset } from '../../services/cashierReportsService';
import {
  EMPLOYEES_STORAGE_KEY,
  EMPLOYEES_SYNC_EVENT,
  getEmployeesList,
} from '../../services/employeesService';
import {
  deleteOperatorOrder,
  getOperatorOrders,
  OPERATOR_ORDERS_SYNC_EVENT,
  updateOperatorOrderDetails,
  type OperatorOrder,
  type OrderApprovalStatus,
} from '../../services/operatorService';
import {
  formatSpaceNumber,
  getTreasuryEntries,
  TREASURY_STORAGE_KEY,
  TREASURY_SYNC_EVENT,
  type TreasuryEntry,
} from '../../services/treasuryService';
import type { Employee } from '../../types/employees';
import { ReceiptModal } from '../ReceiptModal';

type FccPeriod = 'today' | 'yesterday' | 'this_week' | 'this_month' | 'all';

const PERIOD_BUTTONS: { value: FccPeriod; label: string }[] = [
  { value: 'today', label: 'BUGUN' },
  { value: 'yesterday', label: 'KECHA' },
  { value: 'this_week', label: 'HAFTA' },
  { value: 'this_month', label: 'SHU OY' },
  { value: 'all', label: 'BARCHASI' },
];

export function FinancialConfirmationCenter() {
  const [orders, setOrders] = useState<OperatorOrder[]>(getOperatorOrders);
  const [treasuryEntries, setTreasuryEntries] =
    useState<TreasuryEntry[]>(getTreasuryEntries);
  const [employees, setEmployees] = useState<Employee[]>(getEmployeesList);

  const [search, setSearch] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderApprovalStatus>(
    'ALL'
  );
  const [period, setPeriod] = useState<FccPeriod>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [receiptOrder, setReceiptOrder] = useState<OperatorOrder | null>(null);
  const [editingOrder, setEditingOrder] = useState<OperatorOrder | null>(null);
  const [editClientName, setEditClientName] = useState('');
  const [editAmountInput, setEditAmountInput] = useState('');
  const [editStatus, setEditStatus] = useState<OrderApprovalStatus>('PENDING');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const syncAll = () => {
      setOrders(getOperatorOrders());
      setTreasuryEntries(getTreasuryEntries());
      setEmployees(getEmployeesList());
    };
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === null ||
        e.key === EMPLOYEES_STORAGE_KEY ||
        e.key === TREASURY_STORAGE_KEY ||
        e.key === 'delta_crm_operator_orders_v1'
      ) {
        syncAll();
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(OPERATOR_ORDERS_SYNC_EVENT, syncAll);
    window.addEventListener(TREASURY_SYNC_EVENT, syncAll);
    window.addEventListener(EMPLOYEES_SYNC_EVENT, syncAll);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(OPERATOR_ORDERS_SYNC_EVENT, syncAll);
      window.removeEventListener(TREASURY_SYNC_EVENT, syncAll);
      window.removeEventListener(EMPLOYEES_SYNC_EVENT, syncAll);
    };
  }, []);

  const handleSelectPeriod = (nextPeriod: FccPeriod) => {
    setPeriod(nextPeriod);
    const { from, to } = getPeriodDateRange(nextPeriod as ReportPeriodPreset);
    setDateFrom(from);
    setDateTo(to);
  };

  const handleClearFilters = () => {
    setSearch('');
    setOperatorFilter('ALL');
    setStatusFilter('ALL');
    setPeriod('all');
    setDateFrom('');
    setDateTo('');
  };

  const operatorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const emp of employees) {
      if (emp.role === 'OPERATOR') {
        map.set(emp.id, emp.fullName);
      }
    }
    for (const ord of orders) {
      if (!map.has(ord.operatorId)) {
        map.set(ord.operatorId, ord.operatorName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [employees, orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      if (operatorFilter !== 'ALL' && ord.operatorId !== operatorFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && ord.approvalStatus !== statusFilter) {
        return false;
      }
      if (dateFrom && ord.createdDate < dateFrom) return false;
      if (dateTo && ord.createdDate > dateTo) return false;

      if (q) {
        const servicesText = ord.services
          .map((s) => `${s.name} ${s.category} ${s.mixedDetails ?? ''}`)
          .join(' ')
          .toLowerCase();
        const hay = `${ord.orderCode} ${ord.clientName} ${ord.clientPhone} ${ord.operatorName} ${servicesText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, operatorFilter, statusFilter, dateFrom, dateTo]);

  // 5 KPI Metrics
  const kpi = useMemo(() => {
    const totalServices = orders.reduce(
      (sum, o) => sum + Math.max(1, o.services.length),
      0
    );
    const ordersTurnover = orders
      .filter((o) => o.approvalStatus !== 'REJECTED')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const treasuryTurnover = treasuryEntries
      .filter((e) => (e.approvalStatus ?? 'APPROVED') === 'APPROVED')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const totalTurnover = ordersTurnover + treasuryTurnover;

    const totalProfit = orders
      .filter(
        (o) => o.approvalStatus === 'APPROVED' && o.paymentMethod !== 'Qarzga'
      )
      .reduce((sum, o) => sum + (Number(o.profitAmount) || 0), 0);

    const approvedCount = orders.filter(
      (o) => o.approvalStatus === 'APPROVED'
    ).length;
    const pendingCount = orders.filter(
      (o) => o.approvalStatus === 'PENDING'
    ).length;
    const rejectedCount = orders.filter(
      (o) => o.approvalStatus === 'REJECTED'
    ).length;

    return {
      totalServices,
      totalTurnover,
      totalProfit,
      approvedCount,
      pendingCount,
      rejectedCount,
    };
  }, [orders, treasuryEntries]);

  const resolveOperatorName = (ord: OperatorOrder) =>
    employees.find((e) => e.id === ord.operatorId)?.fullName || ord.operatorName;

  const openEditModal = (ord: OperatorOrder) => {
    setEditingOrder(ord);
    setEditClientName(ord.clientName);
    setEditAmountInput(String(ord.totalAmount));
    setEditStatus(ord.approvalStatus);
    setConfirmDelete(false);
  };

  const parseAmountInput = (raw: string): number => {
    const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
    const num = Number(cleaned);
    return Number.isFinite(num) ? Math.max(0, num) : 0;
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const parsedAmount = parseAmountInput(editAmountInput);
    const updated = updateOperatorOrderDetails(editingOrder.id, {
      clientName: editClientName.trim() || editingOrder.clientName,
      totalAmount: parsedAmount,
      approvalStatus: editStatus,
    });
    setOrders(updated);
    setEditingOrder(null);
    setConfirmDelete(false);
  };

  const handleDeleteOrder = () => {
    if (!editingOrder) return;
    const updated = deleteOperatorOrder(editingOrder.id);
    setOrders(updated);
    setEditingOrder(null);
    setConfirmDelete(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-4 shadow-2xs">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
            Moliyaviy Tasdiqlash Markazi [FCC]
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Barcha xizmat buyurtmalari, moliyaviy aylanma, cheklar va tasdiqlash
            nazorati
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
          <Wallet className="h-4 w-4" />
          <span>DELTA Xizmatlar · FCC</span>
        </span>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-sky-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              JAMI XIZMATLAR
            </span>
            <FileText className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-slate-900 tabular-nums">
            {kpi.totalServices} ta
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-indigo-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              JAMI AYLANMA SUMMA
            </span>
            <Wallet className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-slate-900 tabular-nums">
            {formatSpaceNumber(kpi.totalTurnover)} UZS
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-emerald-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              JAMI SOF FOYDA
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-emerald-600 tabular-nums">
            {formatSpaceNumber(kpi.totalProfit)} UZS
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-amber-400 bg-white p-4 shadow-2xs">
          <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
            TASDIQLANGAN / KUTILMOQDA
          </span>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-xl font-extrabold tabular-nums">
                {kpi.approvedCount}
              </span>
            </div>
            <span className="text-slate-300">/</span>
            <div className="flex items-center gap-1.5 text-amber-500">
              <Clock className="h-4 w-4" />
              <span className="text-xl font-extrabold tabular-nums">
                {kpi.pendingCount}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-rose-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
              RAD ETILGAN
            </span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-rose-600 tabular-nums">
            {kpi.rejectedCount} ta
          </p>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PERIOD_BUTTONS.map((btn) => {
              const active = period === btn.value;
              return (
                <button
                  key={btn.value}
                  type="button"
                  onClick={() => handleSelectPeriod(btn.value)}
                  className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-rose-600"
          >
            <FilterX className="h-3.5 w-3.5" />
            <span>Filtrlarni tozalash</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Qidiruv (ID, MIJOZ, XIZMAT, TEL)
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Masalan: REQ-3334, Jasur, +998..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              OPERATOR
            </label>
            <select
              value={operatorFilter}
              onChange={(e) => setOperatorFilter(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
            >
              <option value="ALL">Barcha operatorlar</option>
              {operatorOptions.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              HOLATI
            </label>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | OrderApprovalStatus)
              }
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
            >
              <option value="ALL">Barchasi</option>
              <option value="APPROVED">TASDIQLANGAN</option>
              <option value="PENDING">KUTILMOQDA</option>
              <option value="REJECTED">RAD ETILGAN</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                DAN
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPeriod('all');
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                GACHA
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPeriod('all');
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                <th className="px-3 py-3">ID</th>
                <th className="px-3 py-3">SANA &amp; VAQT</th>
                <th className="px-3 py-3">OPERATOR</th>
                <th className="px-3 py-3">XIZMAT TURI</th>
                <th className="px-3 py-3">MIJOZ</th>
                <th className="px-3 py-3 text-right">MABLAG&apos; (UZS)</th>
                <th className="px-3 py-3 text-center">HOLATI</th>
                <th className="px-3 py-3 text-center">FAYLLAR</th>
                <th className="px-3 py-3 text-center">HARAKATLAR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-xs text-slate-400"
                  >
                    Tanlangan filtrlar bo&apos;yicha buyurtmalar topilmadi.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const statusBadge =
                    ord.approvalStatus === 'APPROVED'
                      ? {
                          label: 'TASDIQLANGAN',
                          cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
                        }
                      : ord.approvalStatus === 'REJECTED'
                        ? {
                            label: 'RAD ETILGAN',
                            cls: 'border-rose-200 bg-rose-50 text-rose-700',
                          }
                        : {
                            label: 'KUTILMOQDA',
                            cls: 'border-amber-200 bg-amber-50 text-amber-700',
                          };

                  const servicesLabel = ord.services
                    .map((s) =>
                      s.mixedDetails
                        ? `${s.category} (${s.mixedDetails})`
                        : s.category || s.name
                    )
                    .join(', ');

                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3 font-mono font-bold whitespace-nowrap text-slate-800">
                        {ord.orderCode}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-500 tabular-nums">
                        {ord.createdDate} · {ord.createdAt}
                      </td>
                      <td className="px-3 py-3 font-semibold whitespace-nowrap text-slate-800">
                        {resolveOperatorName(ord)}
                      </td>
                      <td
                        title={servicesLabel}
                        className="max-w-[220px] truncate px-3 py-3 text-slate-700"
                      >
                        {servicesLabel || '—'}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-900">
                          {ord.clientName}
                        </p>
                        <p className="text-[10px] text-slate-500 tabular-nums">
                          {ord.clientPhone}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums">
                        <p className="font-bold text-slate-900">
                          {formatSpaceNumber(ord.totalAmount)} UZS
                        </p>
                        <p className="text-[10px] font-semibold text-emerald-600">
                          Foyda: {formatSpaceNumber(ord.profitAmount)} UZS
                        </p>
                      </td>
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center whitespace-nowrap text-slate-500">
                        {ord.attachmentName ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                            <FileText className="h-3 w-3 text-emerald-600" />
                            {ord.attachmentName}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReceiptOrder(ord)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            <Printer className="h-3 w-3" />
                            <span>PRINT</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(ord)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>EDIT</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Print Modal */}
      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrder(null)}
        />
      )}

      {/* Edit Order Modal */}
      {editingOrder && (
        <div
          onClick={() => {
            setEditingOrder(null);
            setConfirmDelete(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-2 border-emerald-500 pb-3">
              <h3 className="text-sm font-extrabold tracking-wide text-emerald-600 uppercase">
                MA&apos;LUMOTLARNI TAHRIRLASH
              </h3>
              <span className="font-mono text-xs font-bold text-slate-500">
                {editingOrder.orderCode}
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-slate-600 uppercase">
                MIJOZ
              </label>
              <input
                type="text"
                required
                value={editClientName}
                onChange={(e) => setEditClientName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-slate-600 uppercase">
                MABLAG&apos; (UZS)
              </label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={editAmountInput}
                onChange={(e) => setEditAmountInput(e.target.value)}
                placeholder="100000,00"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-extrabold tracking-wider text-slate-600 uppercase">
                HOLATI
              </label>
              <select
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(e.target.value as OrderApprovalStatus)
                }
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              >
                <option value="PENDING">KUTILMOQDA</option>
                <option value="APPROVED">TASDIQLANGAN</option>
                <option value="REJECTED">RAD ETILGAN</option>
              </select>
            </div>

            {confirmDelete ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs">
                <p className="font-bold text-rose-800">
                  Ushbu buyurtmani tizimdan aniq o&apos;chirmoqchimisiz?
                </p>
                <div className="mt-2.5 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Yo&apos;q
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteOrder}
                    className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700"
                  >
                    Ha, o&apos;chirish
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-400 bg-rose-50/70 px-3.5 py-2 text-[11px] font-bold text-rose-600 uppercase transition-colors hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>TIZIMDAN O&apos;CHIRISH</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOrder(null);
                      setConfirmDelete(false);
                    }}
                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-[11px] font-bold text-slate-600 uppercase hover:bg-slate-50"
                  >
                    BEKOR
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-[11px] font-bold text-white uppercase shadow-xs hover:bg-emerald-700"
                  >
                    SAQLASH
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
