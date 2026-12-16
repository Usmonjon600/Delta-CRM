import type { PeriodType } from '../types/dashboard';
import type {
  DailyWorkSession,
  Employee,
  EmployeeBalanceRecord,
  EmployeeWorkLog,
} from '../types/employees';

export const EMPLOYEES_STORAGE_KEY = 'delta_crm_employees_v1';
export const EMPLOYEES_SYNC_EVENT = 'delta-employees-updated';

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    code: 'DLT-101',
    fullName: 'Azizbek Karimov',
    login: 'azizbek@delta.uz',
    password: 'delta123',
    role: 'ADMIN',
    phone: '+998 90 123 45 67',
    telegram: '@azizbek_delta',
    salaryType: 'fixed',
    salaryValue: 12_000_000,
    baseSalary: 12_000_000,
    pinCode: '7777',
    workStart: '09:00',
    workEnd: '18:00',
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
    login: 'madina.visa',
    password: 'delta123',
    role: 'OPERATOR',
    phone: '+998 91 456 78 90',
    telegram: '@madina_visa',
    salaryType: 'percent',
    salaryValue: 15,
    baseSalary: 8_500_000,
    pinCode: '2025',
    workStart: '09:00',
    workEnd: '18:00',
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
    login: 'sardor.edu',
    password: 'delta123',
    role: 'OPERATOR',
    phone: '+998 93 777 11 22',
    telegram: '@sardor_edu',
    salaryType: 'percent',
    salaryValue: 12,
    baseSalary: 7_500_000,
    pinCode: '3030',
    workStart: '09:00',
    workEnd: '18:00',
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
    login: 'nilufar.kassa',
    password: 'delta123',
    role: 'CASHIER',
    phone: '+998 97 333 44 55',
    telegram: '@nilufar_kassa',
    salaryType: 'fixed',
    salaryValue: 6_800_000,
    baseSalary: 6_800_000,
    pinCode: '4040',
    workStart: '09:00',
    workEnd: '18:00',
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
    login: 'jasur.op',
    password: 'delta123',
    role: 'OPERATOR',
    phone: '+998 99 888 22 11',
    telegram: '@jasur_op',
    salaryType: 'fixed',
    salaryValue: 5_500_000,
    baseSalary: 5_500_000,
    pinCode: '5050',
    workStart: '09:00',
    workEnd: '18:00',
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
    login: 'dilnoza.ielts',
    password: 'delta123',
    role: 'OPERATOR',
    phone: '+998 90 555 66 77',
    telegram: '@dilnoza_ielts',
    salaryType: 'fixed',
    salaryValue: 9_000_000,
    baseSalary: 9_000_000,
    pinCode: '6060',
    workStart: '09:00',
    workEnd: '18:00',
    bonusXp: 890,
    status: 'ACTIVE',
    ipAddress: '192.168.1.42',
    lastSeen: '28 daqiqa oldin',
    department: 'Edu',
  },
];

/**
 * Barcha xodimlar ro'yxatini (localStorage / INITIAL_EMPLOYEES) qaytaradi.
 */
export function getEmployeesList(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return INITIAL_EMPLOYEES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_EMPLOYEES;
    return parsed.filter(
      (item): item is Employee =>
        Boolean(item) && typeof item === 'object' && typeof item.id === 'string'
    );
  } catch {
    return INITIAL_EMPLOYEES;
  }
}

/**
 * ID bo'yicha xodimning eng so'nggi ma'lumotini (localStorage / INITIAL_EMPLOYEES) qaytaradi.
 */
export function getEmployeeById(employeeId: string): Employee | null {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) {
      return INITIAL_EMPLOYEES.find((e) => e.id === employeeId) ?? null;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_EMPLOYEES.find((e) => e.id === employeeId) ?? null;
    }
    const found = parsed.find(
      (item) => item && typeof item === 'object' && item.id === employeeId
    );
    if (!found) {
      return INITIAL_EMPLOYEES.find((e) => e.id === employeeId) ?? null;
    }
    const base =
      INITIAL_EMPLOYEES.find(
        (d) => d.id === found.id || d.code === found.code
      ) ?? INITIAL_EMPLOYEES[0];
    return { ...base, ...found } as Employee;
  } catch {
    return INITIAL_EMPLOYEES.find((e) => e.id === employeeId) ?? null;
  }
}

/**
 * Mavjud xodimlar ro'yxatiga qarab keyingi unikal DLT-XXX kodini generatsiya qiladi.
 */
export function generateNextEmployeeCode(employees: Employee[]): string {
  const maxNum = employees.reduce((max, emp) => {
    const match = /^DLT-(\d+)$/i.exec(emp.code);
    if (!match) return max;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > max ? num : max;
  }, 100);
  return `DLT-${maxNum + 1}`;
}

/**
 * Keyinchalik Login sahifasi orqali autentifikatsiya qilish uchun tayyor helper.
 */
export function authenticateEmployee(
  employees: Employee[],
  login: string,
  password: string
): Employee | null {
  const normalized = login.trim().toLowerCase();
  return (
    employees.find(
      (emp) =>
        emp.login.toLowerCase() === normalized &&
        emp.password === password &&
        emp.status !== 'BLOCKED'
    ) ?? null
  );
}

const PERIOD_MULTIPLIER: Record<PeriodType, number> = {
  daily: 1,
  monthly: 22,
  yearly: 245,
};

/**
 * Tanlangan davr bo'yicha xodimlarning balans va moliyaviy ko'rsatkichlarini hisoblaydi.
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

    const effectiveMonthlyBase =
      emp.salaryType === 'fixed'
        ? emp.salaryValue
        : Math.round((profitBrought * emp.salaryValue) / 100 / 10000) * 10000;

    const baseReceived =
      period === 'daily'
        ? Math.round((emp.baseSalary / 26) * 0.65 / 10000) * 10000
        : period === 'monthly'
          ? Math.round(emp.baseSalary * 0.7 / 10000) * 10000
          : Math.round(emp.baseSalary * 10.5 / 10000) * 10000;

    const extraPaid = paidAdjustments[emp.id] ?? 0;
    const moneyReceived = baseReceived + extraPaid;

    const rawBalance =
      emp.salaryType === 'percent'
        ? Math.round((profitBrought * emp.salaryValue) / 100) - extraPaid
        : Math.round(effectiveMonthlyBase * 0.45 + profitBrought * 0.08) -
          extraPaid;
    const currentBalance = Math.max(0, rawBalance);
    const loanAmount = idx % 3 === 1 ? 1_200_000 : idx === 4 ? 850_000 : 0;

    return {
      employeeId: emp.id,
      employeeName: emp.fullName,
      employeeCode: emp.code,
      role: emp.role,
      period,
      salaryType: emp.salaryType,
      salaryValue: emp.salaryValue,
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

const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

function formatShortDateWithDay(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const dayName = UZ_WEEKDAYS_SHORT[date.getDay()];
  return `${dd}.${mm}.${yyyy} ${dayName}`;
}

/**
 * Xodimlarning kunlik ish vaqti va oy davomidagi umumiy faoliyatini qaytaradi.
 * Keyinchalik real attendance/session API ga ulash uchun tayyor struktura.
 */
export function getEmployeeWorkLogs(employees: Employee[]): EmployeeWorkLog[] {
  const todayLabel = formatShortDateWithDay(0);
  const yesterdayLabel = formatShortDateWithDay(1);
  const twoDaysAgoLabel = formatShortDateWithDay(2);

  return employees.map((emp, idx) => {
    const isOnlineOrActive = emp.status === 'ONLINE' || emp.status === 'ACTIVE';
    const isBlocked = emp.status === 'BLOCKED';

    const sessions: DailyWorkSession[] = isBlocked
      ? [
          {
            dateLabel: todayLabel,
            timeRange: 'Ishlamagan',
            workedLabel: '0s 0m',
            breakLabel: '0s',
            isWorked: false,
          },
          {
            dateLabel: yesterdayLabel,
            timeRange: 'Ishlamagan',
            workedLabel: '0s 0m',
            breakLabel: '0s',
            isWorked: false,
          },
          {
            dateLabel: twoDaysAgoLabel,
            timeRange: 'Ishlamagan',
            workedLabel: '0s 0m',
            breakLabel: '0s',
            isWorked: false,
          },
        ]
      : [
          {
            dateLabel: todayLabel,
            timeRange: isOnlineOrActive ? `${emp.workStart} - Hozir` : 'Ishlamagan',
            workedLabel: isOnlineOrActive ? `${4 + (idx % 3)}s ${(15 + idx * 7) % 60}m` : '0s 0m',
            breakLabel: isOnlineOrActive ? `${20 + (idx % 3) * 10}m` : '0s',
            isWorked: isOnlineOrActive,
          },
          {
            dateLabel: yesterdayLabel,
            timeRange: idx % 4 === 3 ? 'Ishlamagan' : `${emp.workStart} - ${emp.workEnd}`,
            workedLabel: idx % 4 === 3 ? '0s 0m' : `${8 + (idx % 2)}s ${(10 + idx * 5) % 60}m`,
            breakLabel: idx % 4 === 3 ? '0s' : '1s 0m',
            isWorked: idx % 4 !== 3,
          },
          {
            dateLabel: twoDaysAgoLabel,
            timeRange: `${emp.workStart} - ${emp.workEnd}`,
            workedLabel: `${8 + ((idx + 1) % 2)}s ${(5 + idx * 9) % 60}m`,
            breakLabel: `${45 + (idx % 2) * 15}m`,
            isWorked: true,
          },
        ];

    const monthlyHours = isBlocked ? 0 : 148 + idx * 14;
    const monthlyMins = isBlocked ? 0 : (idx * 17) % 60;

    return {
      employeeId: emp.id,
      employeeName: emp.fullName,
      employeeCode: emp.code,
      role: emp.role,
      avatarUrl: emp.avatarUrl,
      monthlyTotalLabel: `${monthlyHours}s ${monthlyMins}m`,
      sessions,
    };
  });
}
