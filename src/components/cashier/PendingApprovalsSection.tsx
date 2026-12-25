import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Pencil,
  Printer,
  QrCode,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatUzs } from '../../services/clientsService';
import {
  deleteOperatorOrder,
  updateOperatorOrderDetails,
  type OperatorOrder,
  type OrderApprovalStatus,
} from '../../services/operatorService';
import { formatSpaceNumber, type TreasuryEntry } from '../../services/treasuryService';
import { ReceiptModal } from '../ReceiptModal';
import { CameraScannerModal } from './CameraScannerModal';

interface PendingApprovalsSectionProps {
  orders: OperatorOrder[];
  treasuryEntries?: TreasuryEntry[];
  onApprove: (orderId: string) => void;
  onReject: (orderId: string) => void;
}

function extractOrderIdFromScan(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // JSON payload support
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const candidate = parsed.orderCode ?? parsed.id ?? parsed.code;
      if (typeof candidate === 'string' && candidate.trim()) {
        return candidate.trim().replace(/^#/, '').toUpperCase();
      }
    } catch {
      // ignore invalid JSON
    }
  }

  const codeMatch = trimmed.match(/(?:REQ|ORD)-[A-Z0-9-]+/i);
  if (codeMatch) {
    return codeMatch[0].toUpperCase();
  }

  const idLineMatch = trimmed.match(/ID:\s*([A-Z0-9#-]+)/i);
  if (idLineMatch) {
    return idLineMatch[1].replace(/^#/, '').toUpperCase();
  }

  // URL query/path support
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      const paramId = url.searchParams.get('id') || url.searchParams.get('code');
      if (paramId) return paramId.trim().replace(/^#/, '').toUpperCase();
      const lastSeg = url.pathname.split('/').filter(Boolean).pop();
      if (lastSeg) return lastSeg.trim().replace(/^#/, '').toUpperCase();
    } catch {
      // ignore invalid URL
    }
  }

  return trimmed.replace(/^#/, '');
}

export function PendingApprovalsSection({
  orders,
  onApprove,
  onReject,
}: PendingApprovalsSectionProps) {
  const [scanInput, setScanInput] = useState('');
  const [activeQuery, setActiveQuery] = useState<string | null>(null);
  const [rawScanText, setRawScanText] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [receiptOrder, setReceiptOrder] = useState<OperatorOrder | null>(null);
  const [editingOrder, setEditingOrder] = useState<OperatorOrder | null>(null);
  const [editClientName, setEditClientName] = useState('');
  const [editAmountInput, setEditAmountInput] = useState('');
  const [editStatus, setEditStatus] = useState<OrderApprovalStatus>('PENDING');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pendingOrders = orders.filter((o) => o.approvalStatus === 'PENDING');

  const searchResults = useMemo(() => {
    if (!activeQuery) return [];
    const q = activeQuery.trim().replace(/^#/, '').toLowerCase();
    if (!q) return [];
    return orders.filter((ord) => {
      const code = ord.orderCode.replace(/^#/, '').toLowerCase();
      return code === q || code.includes(q) || ord.id.toLowerCase() === q;
    });
  }, [orders, activeQuery]);

  const handleRunSearch = (rawQuery?: string) => {
    const raw = rawQuery ?? scanInput;
    const cleaned = extractOrderIdFromScan(raw);
    if (!cleaned) {
      setActiveQuery(null);
      setRawScanText(null);
      return;
    }
    setScanInput(cleaned);
    setActiveQuery(cleaned);
    setRawScanText(rawQuery && rawQuery.trim() !== cleaned ? rawQuery.trim() : null);
  };

  const handleClearSearch = () => {
    setScanInput('');
    setActiveQuery(null);
    setRawScanText(null);
  };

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
    updateOperatorOrderDetails(editingOrder.id, {
      clientName: editClientName.trim() || editingOrder.clientName,
      totalAmount: parseAmountInput(editAmountInput),
      approvalStatus: editStatus,
    });
    setEditingOrder(null);
    setConfirmDelete(false);
  };

  const handleDeleteOrder = () => {
    if (!editingOrder) return;
    deleteOperatorOrder(editingOrder.id);
    setEditingOrder(null);
    setConfirmDelete(false);
  };

  return (
    <div className="space-y-6">
      <section className="flex min-h-[520px] flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:min-h-[620px]">
        {/* Header + Scanner / Search Bar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
                  KUTILAYOTGAN TASDIQLAR
                </h2>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/80">
                  {pendingOrders.length} ta kutilmoqda
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Operatorlar yuborgan va kassa tasdig‘ini kutayotgan buyurtmalar
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRunSearch();
            }}
            className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap"
          >
            <div className="relative min-w-[175px] flex-1 sm:w-48 sm:flex-none">
              <QrCode className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="QR/SHTRIX KODNI SKANERLANG"
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-2.5 pl-8 text-[11px] font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
            >
              <Search className="h-3.5 w-3.5" />
              <span>QIDIRISH</span>
            </button>

            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-extrabold tracking-wide text-emerald-700 uppercase transition-colors hover:bg-emerald-100"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>KAMERA</span>
            </button>
          </form>
        </div>

        {/* Search Result View OR Normal Pending Approvals List */}
        {activeQuery !== null ? (
          <div className="mt-4 flex flex-1 flex-col space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-emerald-800">
                  Skaner / Qidiruv natijasi:
                </span>
                <span className="rounded-lg bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                  {activeQuery}
                </span>
                {searchResults[0]?.services?.length ? (
                  <span className="rounded-lg border border-emerald-300 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    Xizmat turi:{' '}
                    {searchResults[0].services
                      .map((s) =>
                        s.name && s.category && s.name !== s.category
                          ? `${s.name} (${s.category})`
                          : s.name || s.category
                      )
                      .join(', ')}
                  </span>
                ) : null}
                <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                  ({searchResults.length} ta topildi)
                </span>
              </div>

              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
              >
                <X className="h-3.5 w-3.5" />
                <span>Tozalash / Orqaga</span>
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
                <p className="text-sm font-semibold text-slate-500">
                  Bunday kod bo&apos;yicha xizmat topilmadi
                </p>
                {rawScanText && (
                  <p className="max-w-md rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-[11px] whitespace-pre-line text-slate-600">
                    {rawScanText}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Qayta skanerlash</span>
                </button>
              </div>
            ) : (
              <div className="w-full overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full table-auto border-collapse text-left text-[10.5px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/90 text-[9px] font-extrabold tracking-tight text-slate-500 uppercase">
                      <th className="px-1.5 py-2 whitespace-nowrap">ID</th>
                      <th className="px-1.5 py-2 whitespace-nowrap">SANA &amp; VAQT</th>
                      <th className="px-1.5 py-2 whitespace-nowrap">OPERATOR</th>
                      <th className="px-1.5 py-2">XIZMAT TURI</th>
                      <th className="px-1.5 py-2">MIJOZ</th>
                      <th className="px-1.5 py-2 text-right whitespace-nowrap">MABLAG&apos; (UZS)</th>
                      <th className="px-1.5 py-2 text-center whitespace-nowrap">HOLATI</th>
                      <th className="px-1.5 py-2 text-center whitespace-nowrap">FAYLLAR</th>
                      <th className="px-1.5 py-2 text-center whitespace-nowrap">HARAKATLAR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {searchResults.map((ord) => {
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
                        .map((s) => {
                          const base =
                            s.name && s.category && s.name !== s.category
                              ? `${s.name} (${s.category})`
                              : s.name || s.category;
                          return s.mixedDetails
                            ? `${base} — ${s.mixedDetails}`
                            : base;
                        })
                        .join(', ');

                      return (
                        <tr key={ord.id} className="hover:bg-slate-50/70">
                          <td className="px-1.5 py-2 font-mono font-bold whitespace-nowrap text-slate-800">
                            {ord.orderCode}
                          </td>
                          <td className="px-1.5 py-2 whitespace-nowrap text-slate-500 tabular-nums">
                            {ord.createdDate} · {ord.createdAt}
                          </td>
                          <td
                            title={ord.operatorName}
                            className="max-w-[105px] truncate px-1.5 py-2 font-semibold whitespace-nowrap text-slate-800"
                          >
                            {ord.operatorName}
                          </td>
                          <td
                            title={servicesLabel}
                            className="max-w-[115px] truncate px-1.5 py-2 text-slate-700"
                          >
                            {servicesLabel || '—'}
                          </td>
                          <td className="px-1.5 py-2 whitespace-nowrap">
                            <p
                              title={ord.clientName}
                              className="max-w-[115px] truncate font-semibold text-slate-900"
                            >
                              {ord.clientName}
                            </p>
                            <p className="text-[9.5px] text-slate-500 tabular-nums">
                              {ord.clientPhone}
                            </p>
                          </td>
                          <td className="px-1.5 py-2 text-right whitespace-nowrap tabular-nums">
                            <p className="font-bold text-slate-900">
                              {formatSpaceNumber(ord.totalAmount)} UZS
                            </p>
                            <p className="text-[9px] font-semibold text-emerald-600">
                              Foyda: {formatSpaceNumber(ord.profitAmount)} UZS
                            </p>
                          </td>
                          <td className="px-1.5 py-2 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center gap-1">
                              <span
                                className={`inline-flex rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${statusBadge.cls}`}
                              >
                                {statusBadge.label}
                              </span>
                              {ord.approvalStatus === 'PENDING' && (
                                <button
                                  type="button"
                                  onClick={() => onApprove(ord.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white hover:bg-emerald-700"
                                >
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                  <span>TASDIQLASH</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-1.5 py-2 text-center whitespace-nowrap text-slate-500">
                            {ord.attachmentName ? (
                              <span
                                title={ord.attachmentName}
                                className="inline-flex max-w-[75px] items-center gap-1 truncate rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700"
                              >
                                <FileText className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                                <span className="truncate">{ord.attachmentName}</span>
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-1.5 py-2 text-center whitespace-nowrap">
                            <div className="inline-flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setReceiptOrder(ord)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-1.5 py-1 text-[9.5px] font-bold text-emerald-700 hover:bg-emerald-100"
                              >
                                <Printer className="h-2.5 w-2.5" />
                                <span>PRINT</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(ord)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-1.5 py-1 text-[9.5px] font-bold text-sky-700 hover:bg-sky-100"
                              >
                                <Pencil className="h-2.5 w-2.5" />
                                <span>EDIT</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : pendingOrders.length === 0 ? (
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
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                        #{ord.orderCode}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {ord.services[0]?.category || 'Xizmat'}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {ord.paymentMethod}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {ord.createdAt}
                      </span>
                    </div>

                    <p className="truncate text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">
                        OP: {ord.operatorName}
                      </span>
                      {' · '}
                      <span className="font-semibold text-slate-800">
                        CL: {ord.clientName}
                      </span>
                      {' — '}
                      {serviceSummary}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatUzs(ord.totalAmount)}
                      </p>
                      <p className="text-[11px] font-bold text-emerald-600 tabular-nums">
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

      {cameraOpen && (
        <CameraScannerModal
          onDetected={(decoded) => handleRunSearch(decoded)}
          onClose={() => setCameraOpen(false)}
        />
      )}

      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrder(null)}
        />
      )}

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
