import type {
  ChartDataPoint,
  DashboardStats,
  PeriodType,
} from '../types/dashboard';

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

function buildDailyData(dateKey: string): DashboardStats {
  const slots = ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'];
  const chartData: ChartDataPoint[] = slots.map((label) => ({
    label,
    income: 0,
    expense: 0,
    profit: 0,
  }));

  const [y, m, d] = dateKey.split('-');
  const monthName = UZ_MONTHS[Number(m) - 1] ?? '';

  return {
    period: 'daily',
    periodLabel: `${Number(d)}-${monthName}, ${y}`,
    kpis: {
      income: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Konsultatsiya va xizmat to‘lovlari',
      },
      expense: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Boj, hujjat va operatsion xarajatlar',
      },
      profit: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Sof foyda (Kirim − Chiqim)',
        marginPercent: 0,
      },
    },
    chartData,
    transactions: [],
  };
}

function buildMonthlyData(monthKey: string): DashboardStats {
  const slots = ['1–5', '6–10', '11–15', '16–20', '21–25', '26–30'];
  const chartData: ChartDataPoint[] = slots.map((label) => ({
    label,
    income: 0,
    expense: 0,
    profit: 0,
  }));

  const [year, month] = monthKey.split('-');
  const monthName = UZ_MONTHS[Number(month) - 1] ?? monthKey;

  return {
    period: 'monthly',
    periodLabel: `${monthName} ${year}`,
    kpis: {
      income: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Barcha shartnoma va xizmat tushumlari',
      },
      expense: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Ish haqi, ijara, boj va xarajatlar',
      },
      profit: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Sof foyda (Kirim − Chiqim)',
        marginPercent: 0,
      },
    },
    chartData,
    transactions: [],
  };
}

function buildYearlyData(yearKey: string): DashboardStats {
  const chartData: ChartDataPoint[] = UZ_MONTHS_SHORT.map((label) => ({
    label,
    income: 0,
    expense: 0,
    profit: 0,
  }));

  return {
    period: 'yearly',
    periodLabel: `${yearKey}-yil`,
    kpis: {
      income: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik jami tushum',
      },
      expense: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik operatsion va rasmiy xarajatlar',
      },
      profit: {
        amount: 0,
        changePercent: 0,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Sof yillik foyda (Kirim − Chiqim)',
        marginPercent: 0,
      },
    },
    chartData,
    transactions: [],
  };
}

/**
 * Tanlangan davr va sana bo'yicha Dashboard statistikalarini qaytaradi.
 */
export function getDashboardStats(period: PeriodType, dateKey?: string): DashboardStats {
  const today = new Date();
  const defaultDay = today.toISOString().slice(0, 10);
  const defaultMonth = today.toISOString().slice(0, 7);
  const defaultYear = String(today.getFullYear());

  switch (period) {
    case 'daily':
      return buildDailyData(dateKey && dateKey.length === 10 ? dateKey : defaultDay);
    case 'monthly':
      return buildMonthlyData(dateKey && dateKey.length === 7 ? dateKey : defaultMonth);
    case 'yearly':
      return buildYearlyData(dateKey && dateKey.length === 4 ? dateKey : defaultYear);
  }
}
