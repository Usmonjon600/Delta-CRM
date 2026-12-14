import { getOperatorOrders, type OperatorOrder } from './operatorService';

export const TREASURY_STORAGE_KEY = 'delta_crm_treasury_entries_v1';
export const TREASURY_SYNC_EVENT = 'delta-treasury-updated';
const TREASURY_ZERO_RESET_KEY = 'delta_crm_treasury_zero_reset_v1';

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

export interface TreasuryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'income' | 'expense';
  method: 'cash' | 'card';
  amount: number;
  description: string;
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

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const INITIAL_TREASURY_ENTRIES: TreasuryEntry[] = [];

export function getTreasuryEntries(): TreasuryEntry[] {
  try {
    const raw = localStorage.getItem(TREASURY_STORAGE_KEY);
    if (raw === null) return INITIAL_TREASURY_ENTRIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TREASURY_ENTRIES;
  } catch {
    return INITIAL_TREASURY_ENTRIES;
  }
}

export function getTreasurySummary(): TreasurySummary {
  ensureCleanStartOnce();
  const todayKey = getTodayDateKey();
  const entries = getTreasuryEntries();
  const orders: OperatorOrder[] = getOperatorOrders();

  const todayEntries = entries.filter((e) => e.date === todayKey);

  const entryIncome = todayEntries
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const entryExpense = todayEntries
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  // Only APPROVED orders count toward Treasury KPIs
  const approvedOrders = orders.filter(
    (o) => o.approvalStatus === 'APPROVED'
  );
  const todayApprovedOrders = approvedOrders.filter(
    (o) => o.createdDate === todayKey
  );

  const todayPaidOrders = todayApprovedOrders.filter(
    (o) => o.paymentMethod !== 'Qarzga'
  );

  const ordersIncome = todayPaidOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );
  const ordersProfit = todayPaidOrders.reduce(
    (sum, o) => sum + (Number(o.profitAmount) || 0),
    0
  );

  // CHIQIM faqat haqiqiy kiritilgan chiqim operatsiyalaridan hisoblanadi
  const dailyIncome = entryIncome + ordersIncome;
  const dailyExpense = entryExpense;
  const netProfit = entryIncome - entryExpense + ordersProfit;

  const cashApprovedOrders = approvedOrders.filter(
    (o) => o.paymentMethod === 'Naqd'
  );
  const cashDeltaFromOrders = cashApprovedOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );

  const cashDeltaFromEntries = entries
    .filter((e) => e.method === 'cash')
    .reduce(
      (sum, e) => sum + (e.type === 'income' ? e.amount : -e.amount),
      0
    );
  const cardDeltaFromEntries = entries
    .filter((e) => e.method === 'card')
    .reduce(
      (sum, e) => sum + (e.type === 'income' ? e.amount : -e.amount),
      0
    );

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
