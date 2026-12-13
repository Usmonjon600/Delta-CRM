import type { PeriodType } from '../types/dashboard';
import type {
  Employee,
  EmployeeActivityRecord,
  EmployeeBalanceRecord,
} from '../types/employees';

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    code: 'DLT-101',
    fullName: 'Azizbek Karimov',
    role: 'ADMIN',
    phone: '+998 90 123 45 67',
    telegram: '@azizbek_delta',
    baseSalary: 12_000_000,
    bonusXp: 980,
    status: 'ONLINE',
    ipAddress: '94.158.52.14',
    lastSeen: 'Hozir tizimda',
    department: 'Boshqaruv',
  },
  {
    id: 'emp-2',
    code: 'DLT-102',
    fullName: 'Madina Rahimova',
    role: 'VISA_EXPERT',
    phone: '+998 91 456 78 90',
    telegram: '@madina_visa',
    baseSalary: 8_500_000,
    bonusXp: 840,
    status: 'ONLINE',
    ipAddress: '192.168.1.24',
    lastSeen: '2 daqiqa oldin',
    department: 'Visa',
  },
  {
    id: 'emp-3',
    code: 'DLT-103',
    fullName: 'Sardorbek Tursunov',
    role: 'EDU_CONSULTANT',
    phone: '+998 93 777 11 22',
    telegram: '@sardor_edu',
    baseSalary: 7_500_000,
    bonusXp: 760,
    status: 'ACTIVE',
    ipAddress: '192.168.1.31',
    lastSeen: '15 daqiqa oldin',
    department: 'Edu',
  },
  {
    id: 'emp-4',
    code: 'DLT-104',
    fullName: 'Nilufar Alimova',
    role: 'CASHIER',
    phone: '+998 97 333 44 55',
    telegram: '@nilufar_kassa',
    baseSalary: 6_800_000,
    bonusXp: 650,
    status: 'ONLINE',
    ipAddress: '192.168.1.18',
    lastSeen: 'Hozir tizimda',
    department: 'Boshqaruv',
  },
  {
    id: 'emp-5',
    code: 'DLT-105',
    fullName: 'Jasurbek Qodirov',
    role: 'OPERATOR',
    phone: '+998 99 888 22 11',
    telegram: '@jasur_op',
    baseSalary: 5_500_000,
    bonusXp: 520,
    status: 'OFFLINE',
    ipAddress: '84.54.73.109',
    lastSeen: '3 soat oldin',
    department: 'Edu',
  },
  {
    id: 'emp-6',
    code: 'DLT-106',
    fullName: 'Dilnoza Saidova',
    role: 'TEACHER',
    phone: '+998 90 555 66 77',
    telegram: '@dilnoza_ielts',
    baseSalary: 9_000_000,
    bonusXp: 890,
    status: 'ACTIVE',
    ipAddress: '192.168.1.42',
    lastSeen: '28 daqiqa oldin',
    department: 'Edu',
  },
];

const PERIOD_MULTIPLIER: Record<PeriodType, number> = {
  daily: 1,
  monthly: 22,
  yearly: 245,
};

/**
 * Tanlangan davr bo'yicha xodimlarning balans va moliyaviy ko'rsatkichlarini hisoblaydi.
 * Keyinchalik backend API bilan almashtirish uchun tayyor interfeys.
 */
export function getEmployeeBalances(
  employees: Employee[],
  period: PeriodType,
  paidAdjustments: Record<string, number> = {}
): EmployeeBalanceRecord[] {
  const mult = PERIOD_MULTIPLIER[period];

  return employees.map((emp, idx) => {
    const seed = (idx + 1) * 1.15;
    const dailyProfit = Math.round((1_450_000 * seed) / 10000) * 10000;
    const profitBrought = dailyProfit * mult;
    const turnover = Math.round(profitBrought * 1.48);

    const baseReceived =
      period === 'daily'
        ? Math.round((emp.baseSalary / 26) * 0.65 / 10000) * 10000
        : period === 'monthly'
          ? Math.round(emp.baseSalary * 0.7 / 10000) * 10000
          : Math.round(emp.baseSalary * 10.5 / 10000) * 10000;

    const extraPaid = paidAdjustments[emp.id] ?? 0;
    const moneyReceived = baseReceived + extraPaid;

    const rawBalance = Math.round(emp.baseSalary * 0.45 + profitBrought * 0.08) - extraPaid;
    const currentBalance = Math.max(0, rawBalance);
    const loanAmount = idx % 3 === 1 ? 1_200_000 : idx === 4 ? 850_000 : 0;

    return {
      employeeId: emp.id,
      employeeName: emp.fullName,
      employeeCode: emp.code,
      role: emp.role,
      period,
      profitBrought,
      turnover,
      moneyReceived,
      currentBalance,
      loanAmount,
      baseSalary: emp.baseSalary,
      bonusXp: emp.bonusXp,
    };
  });
}

/**
 * Tanlangan davr bo'yicha xodimlarning ish faoliyati ko'rsatkichlarini qaytaradi.
 */
export function getEmployeeActivities(
  employees: Employee[],
  period: PeriodType
): EmployeeActivityRecord[] {
  const mult = period === 'daily' ? 1 : period === 'monthly' ? 20 : 220;

  const recentActions = [
    'Buyuk Britaniya talaba vizasi arizasini tasdiqladi',
    'Shengen viza hujjatlarini elchixona portaliga yukladi',
    'Janubiy Koreya universiteti uchun grant shartnomasini rasmiylashtirdi',
    'Kunlik kassa kirim-chiqim hisobotini yopdi',
    'Yangi murojaatchilar bilan birlamchi qo‘ng‘iroq o‘tkazdi',
    'IELTS intensiv guruhi dars jadvalini yangiladi',
  ];

  return employees.map((emp, idx) => {
    const baseTasks = 4 + (idx % 4);
    const tasksTotal = baseTasks * mult;
    const efficiency = Math.min(99, 82 + ((idx * 5) % 16));
    const tasksCompleted = Math.round((tasksTotal * efficiency) / 100);
    const applicationsHandled = (2 + (idx % 3)) * mult;
    const clientsConsulted = (3 + (idx % 5)) * mult;

    return {
      employeeId: emp.id,
      employeeName: emp.fullName,
      employeeCode: emp.code,
      role: emp.role,
      period,
      tasksCompleted,
      tasksTotal,
      applicationsHandled,
      clientsConsulted,
      efficiencyPercent: emp.status === 'BLOCKED' ? 0 : efficiency,
      recentAction: recentActions[idx % recentActions.length],
      lastActiveTime: emp.lastSeen,
    };
  });
}
