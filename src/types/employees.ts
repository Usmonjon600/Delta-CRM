import type { PeriodType } from './dashboard';

export type EmployeeRole = 'ADMIN' | 'OPERATOR' | 'CASHIER';

export type EmployeeStatus = 'ONLINE' | 'ACTIVE' | 'OFFLINE' | 'BLOCKED';

export type SalaryType = 'fixed' | 'percent';

export interface Employee {
  id: string;
  code: string;
  fullName: string;
  login: string;
  password: string;
  role: EmployeeRole;
  phone: string;
  telegram?: string;
  salaryType: SalaryType;
  salaryValue: number;
  baseSalary: number;
  pinCode: string;
  workStart: string;
  workEnd: string;
  avatarUrl?: string;
  bonusXp: number;
  status: EmployeeStatus;
  ipAddress: string;
  lastSeen: string;
  department: 'Edu' | 'Visa' | 'Boshqaruv';
}

export interface EmployeeBalanceRecord {
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  role: EmployeeRole;
  period: PeriodType;
  salaryType: SalaryType;
  salaryValue: number;
  profitBrought: number;
  turnover: number;
  moneyReceived: number;
  currentBalance: number;
  loanAmount: number;
  baseSalary: number;
  bonusXp: number;
}

export interface DailyWorkSession {
  dateLabel: string;
  timeRange: string;
  workedLabel: string;
  breakLabel: string;
  isWorked: boolean;
}

export interface EmployeeWorkLog {
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  role: EmployeeRole;
  avatarUrl?: string;
  monthlyTotalLabel: string;
  sessions: DailyWorkSession[];
}

export type EmployeePanelTab =
  | 'employees'
  | 'balance'
  | 'badge'
  | 'requests'
  | 'activity';
