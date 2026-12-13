export type PeriodType = 'daily' | 'monthly' | 'yearly';

export type TransactionType = 'income' | 'expense';

export type ServiceDirection = 'Edu' | 'Visa';

export interface KpiSummary {
  amount: number;
  changePercent: number;
  previousLabel: string;
  subtitle: string;
}

export interface ProfitSummary extends KpiSummary {
  marginPercent: number;
}

export interface DashboardKpis {
  income: KpiSummary;
  expense: KpiSummary;
  profit: ProfitSummary;
}

export interface ChartDataPoint {
  label: string;
  income: number;
  expense: number;
  profit: number;
}

export interface TransactionItem {
  id: string;
  date: string;
  type: TransactionType;
  direction: ServiceDirection;
  description: string;
  amount: number;
  category?: string;
}

export interface DashboardStats {
  period: PeriodType;
  periodLabel: string;
  kpis: DashboardKpis;
  chartData: ChartDataPoint[];
  transactions: TransactionItem[];
}
