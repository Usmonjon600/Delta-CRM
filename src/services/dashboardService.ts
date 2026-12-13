import type {
  ChartDataPoint,
  DashboardStats,
  PeriodType,
  TransactionItem,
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

/**
 * Tanlangan sana/oy/yil asosida deterministik koeffitsient qaytaradi,
 * shunda foydalanuvchi sanani o'zgartirganda statistika jonli ravishda yangilanadi.
 */
function getSeedMultiplier(seedStr: string): number {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }
  return 0.84 + (hash % 35) / 100; // 0.84 .. 1.18
}

function buildDailyData(dateKey: string): DashboardStats {
  const mult = getSeedMultiplier(dateKey);
  const scale = (v: number) => Math.round((v * mult) / 10000) * 10000;

  const rawSlots = [
    { label: '09:00', income: scale(1_800_000), expense: scale(450_000) },
    { label: '11:00', income: scale(3_400_000), expense: scale(900_000) },
    { label: '13:00', income: scale(2_600_000), expense: scale(1_150_000) },
    { label: '15:00', income: scale(4_900_000), expense: scale(1_400_000) },
    { label: '17:00', income: scale(3_950_000), expense: scale(820_000) },
    { label: '19:00', income: scale(2_150_000), expense: scale(680_000) },
  ];

  const chartData: ChartDataPoint[] = rawSlots.map((slot) => ({
    ...slot,
    profit: slot.income - slot.expense,
  }));

  const totalIncome = chartData.reduce((sum, d) => sum + d.income, 0);
  const totalExpense = chartData.reduce((sum, d) => sum + d.expense, 0);
  const totalProfit = totalIncome - totalExpense;
  const marginPercent = totalIncome > 0 ? (totalProfit / totalIncome) * 100 : 0;

  const transactions: TransactionItem[] = [
    {
      id: `d-1-${dateKey}`,
      date: `${dateKey} · 17:40`,
      type: 'income',
      direction: 'Visa',
      description: 'Buyuk Britaniya talaba vizasi paketi (to‘liq hamrohlik)',
      amount: scale(4_200_000),
      category: 'Viza xizmati',
    },
    {
      id: `d-2-${dateKey}`,
      date: `${dateKey} · 15:15`,
      type: 'expense',
      direction: 'Visa',
      description: 'Elchixona konsullik yig‘imi va biometrika to‘lovi',
      amount: scale(1_650_000),
      category: 'Elchixona yig‘imi',
    },
    {
      id: `d-3-${dateKey}`,
      date: `${dateKey} · 14:05`,
      type: 'income',
      direction: 'Edu',
      description: 'Janubiy Koreya universitetiga hujjat topshirish va grant konsultatsiyasi',
      amount: scale(5_500_000),
      category: 'O‘qish / Grant',
    },
    {
      id: `d-4-${dateKey}`,
      date: `${dateKey} · 12:30`,
      type: 'expense',
      direction: 'Edu',
      description: 'Apostil va notarial tarjima xizmatlari (6 ta hujjat)',
      amount: scale(780_000),
      category: 'Tarjima / Hujjat',
    },
    {
      id: `d-5-${dateKey}`,
      date: `${dateKey} · 10:50`,
      type: 'income',
      direction: 'Edu',
      description: 'Germaniya Ausbildung dasturi bo‘yicha individual konsultatsiya',
      amount: scale(1_200_000),
      category: 'Konsultatsiya',
    },
    {
      id: `d-6-${dateKey}`,
      date: `${dateKey} · 09:20`,
      type: 'expense',
      direction: 'Visa',
      description: 'Instagram va Telegram maqsadli reklama byudjeti (kunlik)',
      amount: scale(650_000),
      category: 'Reklama',
    },
  ];

  const [y, m, d] = dateKey.split('-');
  const monthName = UZ_MONTHS[Number(m) - 1] ?? '';

  return {
    period: 'daily',
    periodLabel: `${Number(d)}-${monthName}, ${y}`,
    kpis: {
      income: {
        amount: totalIncome,
        changePercent: 11.4,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Konsultatsiya, viza va o‘qish to‘lovlari',
      },
      expense: {
        amount: totalExpense,
        changePercent: -4.2,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Elchixona yig‘imlari, tarjima va reklama',
      },
      profit: {
        amount: totalProfit,
        changePercent: 18.6,
        previousLabel: 'kechagi kunga nisbatan',
        subtitle: 'Sof foyda (Kirim − Chiqim)',
        marginPercent,
      },
    },
    chartData,
    transactions,
  };
}

function buildMonthlyData(monthKey: string): DashboardStats {
  const mult = getSeedMultiplier(monthKey);
  const scale = (v: number) => Math.round((v * mult) / 50000) * 50000;

  const days = [
    { label: '1–5', income: scale(38_500_000), expense: scale(14_200_000) },
    { label: '6–10', income: scale(46_200_000), expense: scale(17_800_000) },
    { label: '11–15', income: scale(52_900_000), expense: scale(19_400_000) },
    { label: '16–20', income: scale(44_100_000), expense: scale(16_500_000) },
    { label: '21–25', income: scale(58_700_000), expense: scale(21_300_000) },
    { label: '26–30', income: scale(61_400_000), expense: scale(22_900_000) },
  ];

  const chartData: ChartDataPoint[] = days.map((d) => ({
    ...d,
    profit: d.income - d.expense,
  }));

  const totalIncome = chartData.reduce((sum, d) => sum + d.income, 0);
  const totalExpense = chartData.reduce((sum, d) => sum + d.expense, 0);
  const totalProfit = totalIncome - totalExpense;
  const marginPercent = totalIncome > 0 ? (totalProfit / totalIncome) * 100 : 0;

  const [year, month] = monthKey.split('-');
  const monthName = UZ_MONTHS[Number(month) - 1] ?? monthKey;

  const transactions: TransactionItem[] = [
    {
      id: `m-1-${monthKey}`,
      date: `${monthKey}-26`,
      type: 'income',
      direction: 'Edu',
      description: 'Polsha va Latviya universitetlariga guruhli qabul shartnomalari (8 nafar talaba)',
      amount: scale(34_000_000),
      category: 'O‘qish / Grant',
    },
    {
      id: `m-2-${monthKey}`,
      date: `${monthKey}-24`,
      type: 'expense',
      direction: 'Edu',
      description: 'Ofis ijarasi va kommunal xizmatlar to‘lovi',
      amount: scale(14_500_000),
      category: 'Ijara',
    },
    {
      id: `m-3-${monthKey}`,
      date: `${monthKey}-21`,
      type: 'income',
      direction: 'Visa',
      description: 'Shengen biznes va sayyohlik vizalari rasmiylashtiruvi (12 ta ariza)',
      amount: scale(26_400_000),
      category: 'Viza xizmati',
    },
    {
      id: `m-4-${monthKey}`,
      date: `${monthKey}-18`,
      type: 'expense',
      direction: 'Visa',
      description: 'Viza bo‘limi mutaxassislari va konsultantlar ish haqi',
      amount: scale(28_000_000),
      category: 'Ish haqi',
    },
    {
      id: `m-5-${monthKey}`,
      date: `${monthKey}-14`,
      type: 'income',
      direction: 'Edu',
      description: 'AQSH va Kanada til kurslari hamda I-20 hujjat tayyorlash',
      amount: scale(19_800_000),
      category: 'O‘qish xizmati',
    },
    {
      id: `m-6-${monthKey}`,
      date: `${monthKey}-10`,
      type: 'expense',
      direction: 'Edu',
      description: 'Meta Ads, Google Ads va tashqi banner reklama xarajatlari',
      amount: scale(9_200_000),
      category: 'Reklama',
    },
  ];

  return {
    period: 'monthly',
    periodLabel: `${monthName} ${year}`,
    kpis: {
      income: {
        amount: totalIncome,
        changePercent: 14.8,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Barcha o‘quv va viza shartnomalari',
      },
      expense: {
        amount: totalExpense,
        changePercent: 5.1,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Ish haqi, ijara, konsullik va reklama',
      },
      profit: {
        amount: totalProfit,
        changePercent: 21.3,
        previousLabel: 'o‘tgan oyga nisbatan',
        subtitle: 'Sof foyda (Kirim − Chiqim)',
        marginPercent,
      },
    },
    chartData,
    transactions,
  };
}

function buildYearlyData(yearKey: string): DashboardStats {
  const mult = getSeedMultiplier(yearKey);
  const scale = (v: number) => Math.round((v * mult) / 100000) * 100000;

  const monthlyBases = [
    [210_000_000, 88_000_000],
    [235_000_000, 94_000_000],
    [268_000_000, 102_000_000],
    [290_000_000, 108_000_000],
    [325_000_000, 118_000_000],
    [358_000_000, 126_000_000],
    [340_000_000, 121_000_000],
    [372_000_000, 130_000_000],
    [315_000_000, 114_000_000],
    [298_000_000, 110_000_000],
    [284_000_000, 105_000_000],
    [318_000_000, 115_000_000],
  ];

  const chartData: ChartDataPoint[] = UZ_MONTHS_SHORT.map((label, idx) => {
    const income = scale(monthlyBases[idx][0]);
    const expense = scale(monthlyBases[idx][1]);
    return {
      label,
      income,
      expense,
      profit: income - expense,
    };
  });

  const totalIncome = chartData.reduce((sum, d) => sum + d.income, 0);
  const totalExpense = chartData.reduce((sum, d) => sum + d.expense, 0);
  const totalProfit = totalIncome - totalExpense;
  const marginPercent = totalIncome > 0 ? (totalProfit / totalIncome) * 100 : 0;

  const transactions: TransactionItem[] = [
    {
      id: `y-1-${yearKey}`,
      date: `${yearKey} · Avg`,
      type: 'income',
      direction: 'Edu',
      description: 'Kuzgi semestr bo‘yicha Yevropa va Osiyo universitetlariga ommaviy qabul tushumi',
      amount: scale(372_000_000),
      category: 'O‘qish / Grant',
    },
    {
      id: `y-2-${yearKey}`,
      date: `${yearKey} · Iyn`,
      type: 'income',
      direction: 'Visa',
      description: 'Yozgi Work & Travel hamda talaba vizalari mavsumiy tushumi',
      amount: scale(214_000_000),
      category: 'Viza xizmati',
    },
    {
      id: `y-3-${yearKey}`,
      date: `${yearKey} · Avg`,
      type: 'expense',
      direction: 'Edu',
      description: 'Yillik xodimlar ish haqi fondi va bonuslar',
      amount: scale(340_000_000),
      category: 'Ish haqi',
    },
    {
      id: `y-4-${yearKey}`,
      date: `${yearKey} · May`,
      type: 'expense',
      direction: 'Visa',
      description: 'Elchixona yig‘imlari, sug‘urta va rasmiy tarjima xarajatlari',
      amount: scale(185_000_000),
      category: 'Elchixona / Hujjat',
    },
    {
      id: `y-5-${yearKey}`,
      date: `${yearKey} · Mar`,
      type: 'expense',
      direction: 'Edu',
      description: 'Bosh ofis ijarasi va ta’lim ko‘rgazmalari marketing byudjeti',
      amount: scale(142_000_000),
      category: 'Ijara va reklama',
    },
  ];

  return {
    period: 'yearly',
    periodLabel: `${yearKey}-yil`,
    kpis: {
      income: {
        amount: totalIncome,
        changePercent: 24.6,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik jami tushum (Edu & Visa)',
      },
      expense: {
        amount: totalExpense,
        changePercent: 9.8,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Yillik operatsion va rasmiy xarajatlar',
      },
      profit: {
        amount: totalProfit,
        changePercent: 33.9,
        previousLabel: 'o‘tgan yilga nisbatan',
        subtitle: 'Sof yillik foyda (Kirim − Chiqim)',
        marginPercent,
      },
    },
    chartData,
    transactions,
  };
}

/**
 * Tanlangan davr va sana bo'yicha Dashboard statistikalarini qaytaradi.
 * Keyinchalik backend API ga ulash uchun shu funksiyani fetch/axios bilan almashtirish kifoya.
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
