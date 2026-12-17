import { getOperatorOrders, type OperatorOrder } from './operatorService';

export const TREASURY_STORAGE_KEY = 'delta_crm_treasury_entries_v1';
export const TREASURY_SYNC_EVENT = 'delta-treasury-updated';
const TREASURY_ZERO_RESET_KEY = 'delta_crm_treasury_zero_reset_v1';
export const TREASURY_SHIFT_CUTOFF_KEY = 'delta_crm_treasury_shift_cutoff_v1';
export const TREASURY_SHIFT_ARCHIVE_KEY = 'delta_crm_treasury_shift_archive_v1';
export const CASHIER_NOTIFICATIONS_KEY = 'delta_crm_cashier_notifications_v1';

export const MANUAL_OPERATION_TYPES = [
  'KIRIM (Naqd/Kassa)',
  'KIRIM (Karta hisobiga)',
  "Naqd kassadan Kartaga o'tkazish",
  'CHIQIM (Ofis xarajatlari)',
  'CHIQIM (Texnik xodimlar uchun)',
  'Oylik Berish (Salary)',
  'Avans (Commission)',
  'Qarz Berish (Loan)',
  "Yo'l Haqi (Kompaniyadan)",
] as const;

export type ManualOperationType = (typeof MANUAL_OPERATION_TYPES)[number];

export type TreasuryEntryType = 'income' | 'expense' | 'transfer';
export type TreasuryApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface TreasuryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  createdAtMs?: number;
  operationType: ManualOperationType;
  type: TreasuryEntryType;
  method: 'cash' | 'card';
  amount: number;
  description: string;
  cashierId?: string;
  cashierCode?: string;
  cashierName?: string;
  selectedEmployeeId?: string;
  selectedEmployeeName?: string;
  approvalStatus?: TreasuryApprovalStatus;
  rejectReason?: string;
  reviewedAt?: string;
}

export interface CashierTreasuryNotification {
  id: string;
  entryId: string;
  status: 'APPROVED' | 'REJECTED';
  message: string;
  amount: number;
  description: string;
  rejectReason?: string;
  createdAt: string;
  seen: boolean;
}

export interface ClosedShiftArchive {
  id: string;
  closedAt: number;
  date: string;
  cashierName: string;
  summary: TreasurySummary;
}

export interface TreasurySummary {
  dailyIncome: number;
  netProfit: number;
  dailyExpense: number;
  cashBalance: number;
  cardBalance: number;
}

const BASE_CASH_BALANCE = 0;
const BASE_CARD_BALANCE = 0;

function ensureCleanStartOnce(): void {
  try {
    if (!localStorage.getItem(TREASURY_ZERO_RESET_KEY)) {
      localStorage.removeItem('delta_crm_operator_orders_v1');
      localStorage.removeItem(TREASURY_STORAGE_KEY);
      localStorage.setItem(TREASURY_ZERO_RESET_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function resolveOperationEntryType(
  operationType: ManualOperationType
): TreasuryEntryType {
  if (
    operationType === 'KIRIM (Naqd/Kassa)' ||
    operationType === 'KIRIM (Karta hisobiga)'
  ) {
    return 'income';
  }
  if (operationType === "Naqd kassadan Kartaga o'tkazish") {
    return 'transfer';
  }
  return 'expense';
}

export function getTreasuryEntries(): TreasuryEntry[] {
  ensureCleanStartOnce();
  try {
    const raw = localStorage.getItem(TREASURY_STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isApprovedTreasuryEntry(entry: TreasuryEntry): boolean {
  return (entry.approvalStatus ?? 'APPROVED') === 'APPROVED';
}

export function getCashierNotifications(): CashierTreasuryNotification[] {
  try {
    const raw = localStorage.getItem(CASHIER_NOTIFICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markCashierNotificationsSeen(): CashierTreasuryNotification[] {
  const current = getCashierNotifications();
  const next = current.map((n) => ({ ...n, seen: true }));
  try {
    localStorage.setItem(CASHIER_NOTIFICATIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function dismissCashierNotification(
  id: string
): CashierTreasuryNotification[] {
  const next = getCashierNotifications().filter((n) => n.id !== id);
  try {
    localStorage.setItem(CASHIER_NOTIFICATIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function addTreasuryEntry(payload: {
  operationType: ManualOperationType;
  method: 'cash' | 'card';
  amount: number;
  description: string;
  cashierId?: string;
  cashierCode?: string;
  cashierName: string;
  selectedEmployeeId?: string;
  selectedEmployeeName?: string;
}): TreasuryEntry[] {
  const now = new Date();
  const entryType = resolveOperationEntryType(payload.operationType);
  const newEntry: TreasuryEntry = {
    id: `trs-${Date.now()}`,
    date: now.toISOString().slice(0, 10),
    time: now.toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    createdAtMs: now.getTime(),
    operationType: payload.operationType,
    type: entryType,
    method: entryType === 'transfer' ? 'cash' : payload.method,
    amount: Math.max(0, Number(payload.amount) || 0),
    description:
      payload.description.trim() ||
      (payload.selectedEmployeeName
        ? `${payload.operationType} — ${payload.selectedEmployeeName}`
        : payload.operationType),
    cashierId: payload.cashierId,
    cashierCode: payload.cashierCode,
    cashierName: payload.cashierName,
    selectedEmployeeId: payload.selectedEmployeeId || undefined,
    selectedEmployeeName: payload.selectedEmployeeName || undefined,
    approvalStatus: 'PENDING',
  };

  const next = [newEntry, ...getTreasuryEntries()];
  try {
    localStorage.setItem(TREASURY_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(TREASURY_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function updateTreasuryEntryStatus(
  entryId: string,
  status: 'APPROVED' | 'REJECTED',
  rejectReason?: string
): TreasuryEntry[] {
  const now = new Date();
  const reviewedAt = now.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const current = getTreasuryEntries();
  const target = current.find((e) => e.id === entryId);

  const next = current.map((e) =>
    e.id === entryId
      ? {
          ...e,
          approvalStatus: status,
          rejectReason:
            status === 'REJECTED' && rejectReason?.trim()
              ? rejectReason.trim()
              : undefined,
          reviewedAt,
        }
      : e
  );

  try {
    localStorage.setItem(TREASURY_STORAGE_KEY, JSON.stringify(next));
    if (target) {
      const kindLabel =
        target.type === 'income'
          ? 'kirim'
          : target.type === 'transfer'
            ? "o'tkazma"
            : 'chiqim';
      const notif: CashierTreasuryNotification = {
        id: `notif-${Date.now()}`,
        entryId,
        status,
        message:
          status === 'APPROVED'
            ? `Admin ${kindLabel} so‘rovingizni tasdiqladi`
            : `So‘rovingiz admin tomonidan bekor qilindi (rad etildi)`,
        amount: target.amount,
        description: target.description,
        rejectReason:
          status === 'REJECTED' && rejectReason?.trim()
            ? rejectReason.trim()
            : undefined,
        createdAt: reviewedAt,
        seen: false,
      };
      const existingNotifs = getCashierNotifications();
      localStorage.setItem(
        CASHIER_NOTIFICATIONS_KEY,
        JSON.stringify([notif, ...existingNotifs].slice(0, 30))
      );
    }
    window.dispatchEvent(new Event(TREASURY_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }

  return next;
}

export function getShiftCutoffMs(): number {
  try {
    const raw = localStorage.getItem(TREASURY_SHIFT_CUTOFF_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function getEntryTimestampMs(entry: TreasuryEntry): number {
  if (typeof entry.createdAtMs === 'number' && entry.createdAtMs > 0) {
    return entry.createdAtMs;
  }
  const numericId = Number(entry.id.replace(/\D/g, ''));
  return Number.isFinite(numericId) && numericId > 0 ? numericId : 0;
}

export function getOrderTimestampMs(order: OperatorOrder): number {
  if (typeof order.approvedAt === 'number' && order.approvedAt > 0) {
    return order.approvedAt;
  }
  const numericId = Number(order.id.replace(/\D/g, ''));
  return Number.isFinite(numericId) && numericId > 0 ? numericId : 0;
}

export function isInCurrentShift(
  dateStr: string,
  timestampMs: number,
  todayKey: string = getTodayDateKey(),
  cutoffMs: number = getShiftCutoffMs()
): boolean {
  if (dateStr !== todayKey) return false;
  if (cutoffMs <= 0) return true;
  return timestampMs > cutoffMs;
}

export function closeTreasuryShift(cashierName: string): ClosedShiftArchive {
  const summary = getTreasurySummary();
  const now = Date.now();
  const archiveItem: ClosedShiftArchive = {
    id: `shift-${now}`,
    closedAt: now,
    date: getTodayDateKey(),
    cashierName,
    summary,
  };

  try {
    const raw = localStorage.getItem(TREASURY_SHIFT_ARCHIVE_KEY);
    const existing: ClosedShiftArchive[] = raw ? JSON.parse(raw) : [];
    const nextArchive = Array.isArray(existing)
      ? [archiveItem, ...existing]
      : [archiveItem];
    localStorage.setItem(TREASURY_SHIFT_ARCHIVE_KEY, JSON.stringify(nextArchive));
    localStorage.setItem(TREASURY_SHIFT_CUTOFF_KEY, String(now));
    window.dispatchEvent(new Event(TREASURY_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }

  return archiveItem;
}

export function getTreasurySummary(): TreasurySummary {
  ensureCleanStartOnce();
  const todayKey = getTodayDateKey();
  const cutoffMs = getShiftCutoffMs();
  const entries = getTreasuryEntries();
  const orders: OperatorOrder[] = getOperatorOrders();

  const shiftEntries = entries.filter(
    (e) =>
      isApprovedTreasuryEntry(e) &&
      isInCurrentShift(e.date, getEntryTimestampMs(e), todayKey, cutoffMs)
  );

  const entryIncome = shiftEntries
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const entryExpense = shiftEntries
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  // Only APPROVED orders in the current day & active shift count toward Treasury KPIs
  const shiftApprovedOrders = orders.filter(
    (o) =>
      o.approvalStatus === 'APPROVED' &&
      isInCurrentShift(o.createdDate, getOrderTimestampMs(o), todayKey, cutoffMs)
  );

  const shiftPaidOrders = shiftApprovedOrders.filter(
    (o) => o.paymentMethod !== 'Qarzga'
  );

  const ordersIncome = shiftPaidOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );
  const ordersProfit = shiftPaidOrders.reduce(
    (sum, o) => sum + (Number(o.profitAmount) || 0),
    0
  );

  const dailyIncome = entryIncome + ordersIncome;
  const dailyExpense = entryExpense;
  const netProfit = entryIncome - entryExpense + ordersProfit;

  const cashApprovedOrders = shiftApprovedOrders.filter(
    (o) => o.paymentMethod === 'Naqd'
  );
  const cashDeltaFromOrders = cashApprovedOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );

  const cashDeltaFromEntries = shiftEntries.reduce((sum, e) => {
    const amt = Number(e.amount) || 0;
    if (e.type === 'transfer') return sum - amt;
    if (e.method !== 'cash') return sum;
    return sum + (e.type === 'income' ? amt : -amt);
  }, 0);

  const cardDeltaFromEntries = shiftEntries.reduce((sum, e) => {
    const amt = Number(e.amount) || 0;
    if (e.type === 'transfer') return sum + amt;
    if (e.method !== 'card') return sum;
    return sum + (e.type === 'income' ? amt : -amt);
  }, 0);

  return {
    dailyIncome,
    netProfit,
    dailyExpense,
    cashBalance: BASE_CASH_BALANCE + cashDeltaFromOrders + cashDeltaFromEntries,
    cardBalance: BASE_CARD_BALANCE + cardDeltaFromEntries,
  };
}

export function formatSpaceNumber(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.round(Math.abs(value));
  return `${sign}${abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;
}
