import type {
  ChartDataPoint,
  DashboardStats,
  PeriodType,
  TransactionItem,
} from '../types/dashboard';
import { getOperatorOrders, type OperatorOrder } from './operatorService';
import {
  getTreasuryEntries,
  isApprovedTreasuryEntry,
  type TreasuryEntry,
} from './treasuryService';

const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

const UZ_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyn',
  'Iyl',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
];

function toTransactionsList(
  orders: OperatorOrder[],
  entries: TreasuryEntry[]
): TransactionItem[] {
  const list: TransactionItem[] = [];

  for (const ord of orders) {
    const paidAmount =
      ord.paymentMethod !== 'Qarzga' ? Number(ord.totalAmount) || 0 : 0;
    if (paidAmount > 0) {
      list.push({
        id: `${ord.id}-in`,
        date: `${ord.createdDate} · ${ord.createdAt}`,
        type: 'income',
        direction: 'Edu',
        description: `${ord.clientName} — ${ord.services
          .map(
            (s) =>
              `${s.name} (${s.category}${
                s.mixedDetails ? ` — ${s.mixedDetails}` : ''
              })`
          )
          .join(', ')}`,
        amount: paidAmount,
        category: `${ord.paymentMethod} · OP: ${ord.operatorName}`,
      });
    }
  }

  for (const entry of entries) {
    if (entry.type === 'transfer') continue;
    list.push({
      id: entry.id,
      date: entry.time ? `${entry.date} · ${entry.time}` : entry.date,
      type: entry.type,
      direction: entry.method === 'card' ? 'Visa' : 'Edu',
      description: `${entry.operationType}${
        entry.description && entry.description !== entry.operationType
          ? ` — ${entry.description}`
          : ''
      }`,
      amount: entry.amount,
      category: `${entry.method === 'card' ? 'Karta' : 'Naqd'}${
        entry.cashierName ? ` · ${entry.cashierName}` : ''
      }`,
    });
  }

  return list;
}

function summarize(orders: OperatorOrder[], entries: TreasuryEntry[]) {
  const paidOrders = orders.filter((o) => o.paymentMethod !== 'Qarzga');
  const ordersIncome = paidOrders.reduce(
    (s, o) => s + (Number(o.totalAmount) || 0),
    0
  );
  const ordersProfit = paidOrders.reduce(
    (s, o) => s + (Number(o.profitAmount) || 0),
    0
  );

  const entryIncome = entries
    .filter((e) => e.type === 'income')
    .reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const entryExpense = entries
    .filter((e) => e.type === 'expense')
    .reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const income = ordersIncome + entryIncome;
  const expense = entryExpense;
  const profit = ordersProfit + entryIncome - entryExpense;
  const marginPercent = income > 0 ? (profit / income) * 100 : 0;
  return { income, expense, profit, marginPercent };
}

function buildDailyData(
  dateKey: string,
  approvedOrders: OperatorOrder[],
  entries: TreasuryEntry[]
): DashboardStats {
  const matchingOrders = approvedOrders.filter((o) => o.createdDate === dateKey);
  const matchingEntries = entries.filter((e) => e.date === dateKey);
  const { income, expense, profit, marginPercent } = summarize(
    matchingOrders,
    matchingEntries
  );

  const slots = [
    { label: '09:00', minH: 0, maxH: 10 },
    { label: '11:00', minH: 11, maxH: 12 },
    { label: '13:00', minH: 13, maxH: 14 },
    { label: '15:00', minH: 15, maxH: 16 },
    { label: '17:00', minH: 17, maxH: 18 },
    { label: '19:00', minH: 19, maxH: 23 },
  ];

  const chartData: ChartDataPoint[] = slots.map((slot, idx) => {
    const slotOrders = matchingOrders.filter((o) => {
      const hour = Number(o.createdAt.split(':')[0]);
      return Number.isFinite(hour) && hour >= slot.minH && hour <= slot.maxH;
    });
    const slotEntries = idx === 0 ? matchingEntries : [];
    const s = summarize(slotOrders, slotEntries);
    return {
      label: slot.label,
      income: s.income,
      expense: s.expense,
      profit: s.profit,
    };
  });

  const [y, m, d] = dateKey.split('-');
  const monthName = UZ_MONTHS[Number(m) - 1] ?? '';

  return {
    period: 'daily',
    periodLabel: `${Number(d)}-${monthName}, ${y}`,
    kpis: {
      income: {
        amount: income,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Tasdiqlangan kunlik xizmat to‘lovlari',
      },
      expense: {
        amount: expense,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Kiritilgan kunlik chiqimlar',
      },
      profit: {
        amount: profit,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Sof foyda',
        marginPercent,
      },
    },
    chartData,
    transactions: toTransactionsList(matchingOrders, matchingEntries),
  };
}

function buildMonthlyData(
  monthKey: string,
  approvedOrders: OperatorOrder[],
  entries: TreasuryEntry[]
): DashboardStats {
  const matchingOrders = approvedOrders.filter((o) =>
    o.createdDate.startsWith(monthKey)
  );
  const matchingEntries = entries.filter((e) => e.date.startsWith(monthKey));
  const { income, expense, profit, marginPercent } = summarize(
    matchingOrders,
    matchingEntries
  );

  const buckets = [
    { label: '1–5', minD: 1, maxD: 5 },
    { label: '6–10', minD: 6, maxD: 10 },
    { label: '11–15', minD: 11, maxD: 15 },
    { label: '16–20', minD: 16, maxD: 20 },
    { label: '21–25', minD: 21, maxD: 25 },
    { label: '26–31', minD: 26, maxD: 31 },
  ];

  const chartData: ChartDataPoint[] = buckets.map((b) => {
    const bucketOrders = matchingOrders.filter((o) => {
      const day = Number(o.createdDate.split('-')[2]);
      return Number.isFinite(day) && day >= b.minD && day <= b.maxD;
    });
    const bucketEntries = matchingEntries.filter((e) => {
      const day = Number(e.date.split('-')[2]);
      return Number.isFinite(day) && day >= b.minD && day <= b.maxD;
    });
    const s = summarize(bucketOrders, bucketEntries);
    return {
      label: b.label,
      income: s.income,
      expense: s.expense,
      profit: s.profit,
    };
  });

  const [year, month] = monthKey.split('-');
  const monthName = UZ_MONTHS[Number(month) - 1] ?? monthKey;

  return {
    period: 'monthly',
    periodLabel: `${monthName} ${year}`,
    kpis: {
      income: {
        amount: income,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Tasdiqlangan oylik shartnoma va xizmat tushumlari',
      },
      expense: {
        amount: expense,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Kiritilgan oylik chiqimlar',
      },
      profit: {
        amount: profit,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Sof foyda',
        marginPercent,
      },
    },
    chartData,
    transactions: toTransactionsList(matchingOrders, matchingEntries),
  };
}

function buildYearlyData(
  yearKey: string,
  approvedOrders: OperatorOrder[],
  entries: TreasuryEntry[]
): DashboardStats {
  const matchingOrders = approvedOrders.filter((o) =>
    o.createdDate.startsWith(yearKey)
  );
  const matchingEntries = entries.filter((e) => e.date.startsWith(yearKey));
  const { income, expense, profit, marginPercent } = summarize(
    matchingOrders,
    matchingEntries
  );

  const chartData: ChartDataPoint[] = UZ_MONTHS_SHORT.map((label, idx) => {
    const mCode = `${yearKey}-${String(idx + 1).padStart(2, '0')}`;
    const monthOrders = matchingOrders.filter((o) =>
      o.createdDate.startsWith(mCode)
    );
    const monthEntries = matchingEntries.filter((e) =>
      e.date.startsWith(mCode)
    );
    const s = summarize(monthOrders, monthEntries);
    return {
      label,
      income: s.income,
      expense: s.expense,
      profit: s.profit,
    };
  });

  return {
    period: 'yearly',
    periodLabel: `${yearKey}-yil`,
    kpis: {
      income: {
        amount: income,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik jami tasdiqlangan tushum',
      },
      expense: {
        amount: expense,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik kiritilgan chiqimlar',
      },
      profit: {
        amount: profit,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Sof yillik foyda',
        marginPercent,
      },
    },
    chartData,
    transactions: toTransactionsList(matchingOrders, matchingEntries),
  };
}

/**
 * Tanlangan davr va sana bo'yicha Dashboard statistikalarini Kassir tasdiqlagan
 * operatsiyalar va haqiqiy g'azna yozuvlari asosida dinamik qaytaradi.
 */
export function getDashboardStats(period: PeriodType, dateKey?: string): DashboardStats {
  const today = new Date();
  const defaultDay = today.toISOString().slice(0, 10);
  const defaultMonth = today.toISOString().slice(0, 7);
  const defaultYear = String(today.getFullYear());

  const approvedOrders = getOperatorOrders().filter(
    (o) => o.approvalStatus === 'APPROVED'
  );
  const entries = getTreasuryEntries().filter(isApprovedTreasuryEntry);

  switch (period) {
    case 'daily':
      return buildDailyData(
        dateKey && dateKey.length === 10 ? dateKey : defaultDay,
        approvedOrders,
        entries
      );
    case 'monthly':
      return buildMonthlyData(
        dateKey && dateKey.length === 7 ? dateKey : defaultMonth,
        approvedOrders,
        entries
      );
    case 'yearly':
      return buildYearlyData(
        dateKey && dateKey.length === 4 ? dateKey : defaultYear,
        approvedOrders,
        entries
      );
  }
}
