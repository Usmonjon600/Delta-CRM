import type { PeriodType } from './dashboard';

export type EmployeeRole =
  | 'ADMIN'
  | 'OPERATOR'
  | 'CASHIER'
  | 'TEACHER'
  | 'VISA_EXPERT'
  | 'EDU_CONSULTANT';

export type EmployeeStatus = 'ONLINE' | 'ACTIVE' | 'OFFLINE' | 'BLOCKED';

export interface Employee {
  id: string;
  code: string;
  fullName: string;
  role: EmployeeRole;
  phone: string;
  telegram?: string;
  baseSalary: number;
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
  profitBrought: number;
  turnover: number;
  moneyReceived: number;
  currentBalance: number;
  loanAmount: number;
  baseSalary: number;
  bonusXp: number;
}

export interface EmployeeActivityRecord {
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  role: EmployeeRole;
  period: PeriodType;
  tasksCompleted: number;
  tasksTotal: number;
  applicationsHandled: number;
  clientsConsulted: number;
  efficiencyPercent: number;
  recentAction: string;
  lastActiveTime: string;
}

export type EmployeePanelTab = 'employees' | 'balance' | 'badge' | 'activity';
