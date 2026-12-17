import type { PeriodType } from '../types/dashboard';
import type {
  DailyWorkSession,
  Employee,
  EmployeeBalanceRecord,
  EmployeeWorkLog,
} from '../types/employees';
import { getOperatorOrders } from './operatorService';
import {
  getAllShiftLogs,
  getElapsedSeconds,
  loadShiftState,
} from './shiftService';
import {
  getTreasuryEntries,
  isApprovedTreasuryEntry,
} from './treasuryService';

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

function matchesPeriodDate(dateStr: string, period: PeriodType): boolean {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  if (period === 'daily') return dateStr === `${y}-${m}-${d}`;
  if (period === 'monthly') return dateStr.startsWith(`${y}-${m}`);
  return dateStr.startsWith(`${y}`);
}

export interface EmployeeBalanceAdjustment {
  balancePaid: number;
  loanAdded: number;
}

/**
 * Tanlangan davr bo'yicha xodimlarning haqiqiy balans va moliyaviy ko'rsatkichlarini 0 dan hisoblaydi.
 */
export function getEmployeeBalances(
  employees: Employee[],
  period: PeriodType,
  paidAdjustments: Record<string, EmployeeBalanceAdjustment | number> = {}
): EmployeeBalanceRecord[] {
  const orders = getOperatorOrders();
  const entries = getTreasuryEntries().filter(isApprovedTreasuryEntry);

  return employees.map((emp) => {
    const empApprovedPaidOrders = orders.filter(
      (o) =>
        o.operatorId === emp.id &&
        o.approvalStatus === 'APPROVED' &&
        o.paymentMethod !== 'Qarzga' &&
        matchesPeriodDate(o.createdDate, period)
    );

    const profitBrought = empApprovedPaidOrders.reduce(
      (sum, o) => sum + (Number(o.profitAmount) || 0),
      0
    );
    const turnover = empApprovedPaidOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );

    const earnedShare =
      emp.salaryType === 'percent'
        ? empApprovedPaidOrders.reduce(
            (sum, o) => sum + (Number(o.operatorShareAmount) || 0),
            0
          )
        : 0;

    const empEntries = entries.filter(
      (e) =>
        e.selectedEmployeeId === emp.id && matchesPeriodDate(e.date, period)
    );

    const salaryAndAdvancePaid = empEntries
      .filter(
        (e) =>
          e.operationType === 'Oylik Berish (Salary)' ||
          e.operationType === 'Avans (Commission)'
      )
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const loanFromEntries = empEntries
      .filter((e) => e.operationType === 'Qarz Berish (Loan)')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const rawAdj = paidAdjustments[emp.id];
    const adj: EmployeeBalanceAdjustment =
      typeof rawAdj === 'number'
        ? { balancePaid: rawAdj, loanAdded: 0 }
        : rawAdj && typeof rawAdj === 'object'
          ? {
              balancePaid: Number(rawAdj.balancePaid) || 0,
              loanAdded: Number(rawAdj.loanAdded) || 0,
            }
          : { balancePaid: 0, loanAdded: 0 };

    const moneyReceived = salaryAndAdvancePaid + adj.balancePaid + adj.loanAdded;
    const loanAmount = loanFromEntries + adj.loanAdded;
    const currentBalance = earnedShare - (salaryAndAdvancePaid + adj.balancePaid);
    const bonusXp = empApprovedPaidOrders.length * 10;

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
      bonusXp,
    };
  });
}

const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

function getCurrentMonthDaysDesc(now: Date): {
  dateKey: string;
  label: string;
}[] {
  const yyyy = now.getFullYear();
  const monthIdx = now.getMonth();
  const mm = String(monthIdx + 1).padStart(2, '0');
  const todayDate = now.getDate();

  const days: { dateKey: string; label: string }[] = [];
  for (let dayNum = todayDate; dayNum >= 1; dayNum--) {
    const d = new Date(yyyy, monthIdx, dayNum);
    const dd = String(dayNum).padStart(2, '0');
    const dayName = UZ_WEEKDAYS_SHORT[d.getDay()];
    days.push({
      dateKey: `${yyyy}-${mm}-${dd}`,
      label: `${dd}.${mm}.${yyyy} ${dayName}`,
    });
  }
  return days;
}

function formatHoursMinutes(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe === 0) return '0s 0m';
  const totalMins = Math.max(1, Math.round(safe / 60));
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}s ${mins}m`;
}

function formatBreakShort(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe === 0) return '0s 0m';
  const totalMins = Math.max(1, Math.round(safe / 60));
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}s ${mins}m`;
}

function formatTimeHHMM(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Xodimlarning (faqat Operator va Kassir) haqiqiy smena yozuvlari va jonli taymer asosidagi ish faoliyatini qaytaradi.
 */
export function getEmployeeWorkLogs(employees: Employee[]): EmployeeWorkLog[] {
  const nowMs = Date.now();
  const now = new Date(nowMs);
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const days = getCurrentMonthDaysDesc(now);
  const allLogs = getAllShiftLogs();

  return employees
    .filter((emp) => emp.role.toUpperCase() !== 'ADMIN')
    .map((emp) => {
      const empLogs = allLogs.filter((l) => l.employeeId === emp.id);
      const liveShift = loadShiftState(emp.id);
      const hasActiveShift = liveShift.status !== 'idle';
      const liveElapsed = hasActiveShift
        ? getElapsedSeconds(liveShift, nowMs)
        : 0;

      const sessions: DailyWorkSession[] = days.map((dayInfo, dayIdx) => {
        const dayLogs = empLogs.filter((l) => l.date === dayInfo.dateKey);
        const isToday = dayIdx === 0;

        if (dayLogs.length === 0 && !(isToday && hasActiveShift)) {
          return {
            dateLabel: dayInfo.label,
            timeRange: 'Ishlamagan',
            workedLabel: '0s 0m',
            breakLabel: '0s 0m',
            isWorked: false,
          };
        }

        const activeLog = dayLogs.find((l) => l.endedAtMs === null);
        const closedSeconds = dayLogs
          .filter((l) => l.endedAtMs !== null)
          .reduce((sum, l) => sum + l.workedSeconds, 0);
        const totalWorkedSec =
          closedSeconds + (isToday && hasActiveShift ? liveElapsed : 0);
        const ongoingBreakSec =
          isToday &&
          liveShift.status === 'paused' &&
          liveShift.breakStartedAt
            ? Math.max(0, Math.floor((nowMs - liveShift.breakStartedAt) / 1000))
            : 0;
        const totalBreakSec =
          dayLogs.reduce((sum, l) => sum + l.breakSeconds, 0) + ongoingBreakSec;

        let timeRange = 'Ishlamagan';
        if (dayLogs.length > 0) {
          const earliestStart = Math.min(...dayLogs.map((l) => l.startedAtMs));
          if (activeLog || (isToday && hasActiveShift)) {
            timeRange = `${formatTimeHHMM(earliestStart)} - Hozir`;
          } else {
            const latestEnd = Math.max(
              ...dayLogs.map((l) => l.endedAtMs ?? l.startedAtMs)
            );
            timeRange = `${formatTimeHHMM(earliestStart)} - ${formatTimeHHMM(latestEnd)}`;
          }
        } else if (isToday && hasActiveShift) {
          const approxStart = liveShift.lastResumedAt ?? nowMs;
          timeRange = `${formatTimeHHMM(approxStart)} - Hozir`;
        }

        return {
          dateLabel: dayInfo.label,
          timeRange,
          workedLabel: formatHoursMinutes(totalWorkedSec),
          breakLabel: formatBreakShort(totalBreakSec),
          isWorked: true,
        };
      });

      const monthlyClosedSec = empLogs
        .filter(
          (l) => l.date.startsWith(currentMonthPrefix) && l.endedAtMs !== null
        )
        .reduce((sum, l) => sum + l.workedSeconds, 0);
      const activeLogThisMonth = empLogs.some(
        (l) => l.date.startsWith(currentMonthPrefix) && l.endedAtMs === null
      );
      const monthlyTotalSec =
        monthlyClosedSec +
        (hasActiveShift && (activeLogThisMonth || empLogs.length === 0)
          ? liveElapsed
          : 0);

      return {
        employeeId: emp.id,
        employeeName: emp.fullName,
        employeeCode: emp.code,
        role: emp.role,
        avatarUrl: emp.avatarUrl,
        monthlyTotalLabel: formatHoursMinutes(monthlyTotalSec),
        sessions,
      };
    });
}
