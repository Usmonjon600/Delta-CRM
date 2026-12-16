import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  FileDown,
  FileSpreadsheet,
  FilterX,
  Printer,
  Scale,
  Search,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import {
  buildEmployeeReports,
  buildJournalItems,
  downloadEmployeeReportPdf,
  exportReportsCsv,
  filterJournalItems,
  getPeriodDateRange,
  type EmployeeReportRow,
  type ReportMethodFilter,
  type ReportPeriodPreset,
  type ReportsFilterState,
  type ReportTypeFilter,
} from '../../services/cashierReportsService';
import {
  EMPLOYEES_STORAGE_KEY,
  getEmployeesList,
} from '../../services/employeesService';
import type { OperatorOrder } from '../../services/operatorService';
import {
  formatSpaceNumber,
  type TreasuryEntry,
} from '../../services/treasuryService';
import type { Employee } from '../../types/employees';
import { EmployeeReportDetailModal } from './EmployeeReportDetailModal';

interface TransactionsReportsSectionProps {
  orders: OperatorOrder[];
  treasuryEntries: TreasuryEntry[];
}

type ReportsTab = 'employees' | 'journal';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    exportCsv: string;
    printBtn: string;
    kpiIncome: string;
    kpiExpense: string;
    kpiBalance: string;
    kpiWorks: string;
    periodLabel: string;
    periods: Record<ReportPeriodPreset, string>;
    clearFilters: string;
    searchLabel: string;
    searchPlaceholder: string;
    employeeLabel: string;
    allEmployees: string;
    roleLabel: string;
    allRoles: string;
    typeLabel: string;
    allTypes: string;
    typeIncome: string;
    typeExpense: string;
    methodLabel: string;
    allMethods: string;
    cash: string;
    card: string;
    dateFrom: string;
    dateTo: string;
    applyBtn: string;
    tabEmployees: string;
    tabJournal: string;
    tableTitle: string;
    totalRow: string;
    viewBtn: string;
    pdfBtn: string;
    emptyJournal: string;
    emptyEmployees: string;
  }
> = {
  uz: {
    title: 'Tranzaksiyalar & Xodimlar Hisoboti',
    subtitle:
      "Kassa kirimi, chiqimi, sof balans va barcha xodimlar kesimidagi batafsil moliyaviy hisobotlar",
    exportCsv: 'EXCEL / CSV',
    printBtn: 'CHOP ETISH',
    kpiIncome: 'KASSA KIRIMI',
    kpiExpense: 'KASSA CHIQIMI',
    kpiBalance: 'SOF BALANS',
    kpiWorks: 'JAMI AMALLAR',
    periodLabel: 'DAVR:',
    periods: {
      all: 'Barchasi',
      today: 'Bugun',
      yesterday: 'Kecha',
      this_week: 'Bu hafta',
      this_month: 'Bu oy',
      last_month: "O'tgan oy",
    },
    clearFilters: 'Filtrlarni tozalash',
    searchLabel: 'Qidiruv (Ism, Shartnoma, Tavsif):',
    searchPlaceholder: 'Masalan: Dilmurod, ORD-123...',
    employeeLabel: 'Xodim:',
    allEmployees: 'Barcha xodimlar',
    roleLabel: 'Lavozim:',
    allRoles: 'Barcha lavozimlar',
    typeLabel: 'Turi:',
    allTypes: 'Barchasi (Kirim & Chiqim)',
    typeIncome: 'Kirim',
    typeExpense: 'Chiqim',
    methodLabel: "To'lov usuli:",
    allMethods: 'Barchasi',
    cash: 'Naqd',
    card: 'Karta',
    dateFrom: 'Sana (Dan)',
    dateTo: 'Sana (Gacha)',
    applyBtn: "QO'LLASH",
    tabEmployees: 'XODIMLAR HISOBOTI (OPERATOR, KASSIR, ADMIN)',
    tabJournal: 'KASSA AMALLARI JURNALI',
    tableTitle: 'XODIMLAR KESIMIDAGI NATIJALAR VA DAROMADLAR',
    totalRow: "JAMI YIG'INDI:",
    viewBtn: "KO'RISH",
    pdfBtn: 'PDF',
    emptyJournal: 'Tanlangan filtrlar bo‘yicha kassa amallari topilmadi.',
    emptyEmployees: 'Tanlangan filtrlar bo‘yicha xodimlar topilmadi.',
  },
  en: {
    title: 'Transactions & Employee Reports',
    subtitle:
      'Cash inflow, outflow, net balance, and detailed financial analytics by employee',
    exportCsv: 'EXCEL / CSV',
    printBtn: 'PRINT',
    kpiIncome: 'CASH INCOME',
    kpiExpense: 'CASH EXPENSE',
    kpiBalance: 'NET BALANCE',
    kpiWorks: 'TOTAL OPERATIONS',
    periodLabel: 'PERIOD:',
    periods: {
      all: 'All',
      today: 'Today',
      yesterday: 'Yesterday',
      this_week: 'This week',
      this_month: 'This month',
      last_month: 'Last month',
    },
    clearFilters: 'Clear filters',
    searchLabel: 'Search (Name, Order, Description):',
    searchPlaceholder: 'e.g. Dilmurod, ORD-123...',
    employeeLabel: 'Employee:',
    allEmployees: 'All employees',
    roleLabel: 'Role:',
    allRoles: 'All roles',
    typeLabel: 'Type:',
    allTypes: 'All (Income & Expense)',
    typeIncome: 'Income',
    typeExpense: 'Expense',
    methodLabel: 'Payment method:',
    allMethods: 'All',
    cash: 'Cash',
    card: 'Card',
    dateFrom: 'Date (From)',
    dateTo: 'Date (To)',
    applyBtn: 'APPLY',
    tabEmployees: 'EMPLOYEE REPORTS (OPERATOR, CASHIER, ADMIN)',
    tabJournal: 'CASH JOURNAL',
    tableTitle: 'RESULTS AND REVENUE BY EMPLOYEE',
    totalRow: 'TOTAL:',
    viewBtn: 'VIEW',
    pdfBtn: 'PDF',
    emptyJournal: 'No cash operations found for the selected filters.',
    emptyEmployees: 'No employees found for the selected filters.',
  },
  ru: {
    title: 'Транзакции и отчёты сотрудников',
    subtitle:
      'Приходы, расходы, чистый баланс кассы и детальная аналитика по сотрудникам',
    exportCsv: 'EXCEL / CSV',
    printBtn: 'ПЕЧАТЬ',
    kpiIncome: 'ПРИХОД КАССЫ',
    kpiExpense: 'РАСХОД КАССЫ',
    kpiBalance: 'ЧИСТЫЙ БАЛАНС',
    kpiWorks: 'ВСЕГО ОПЕРАЦИЙ',
    periodLabel: 'ПЕРИОД:',
    periods: {
      all: 'Все',
      today: 'Сегодня',
      yesterday: 'Вчера',
      this_week: 'Эта неделя',
      this_month: 'Этот месяц',
      last_month: 'Прошлый месяц',
    },
    clearFilters: 'Сбросить фильтры',
    searchLabel: 'Поиск (Имя, Договор, Описание):',
    searchPlaceholder: 'Например: Dilmurod, ORD-123...',
    employeeLabel: 'Сотрудник:',
    allEmployees: 'Все сотрудники',
    roleLabel: 'Должность:',
    allRoles: 'Все должности',
    typeLabel: 'Тип:',
    allTypes: 'Все (Приход и Расход)',
    typeIncome: 'Приход',
    typeExpense: 'Расход',
    methodLabel: 'Способ оплаты:',
    allMethods: 'Все',
    cash: 'Нал',
    card: 'Карта',
    dateFrom: 'Дата (От)',
    dateTo: 'Дата (До)',
    applyBtn: 'ПРИМЕНИТЬ',
    tabEmployees: 'ОТЧЁТЫ СОТРУДНИКОВ (OPERATOR, CASHIER, ADMIN)',
    tabJournal: 'ЖУРНАЛ КАССОВЫХ ОПЕРАЦИЙ',
    tableTitle: 'РЕЗУЛЬТАТЫ И ДОХОДЫ ПО СОТРУДНИКАМ',
    totalRow: 'ИТОГО:',
    viewBtn: 'ПРОСМОТР',
    pdfBtn: 'PDF',
    emptyJournal: 'Кассовые операции по выбранным фильтрам не найдены.',
    emptyEmployees: 'Сотрудники по выбранным фильтрам не найдены.',
  },
};

const INITIAL_FILTERS: ReportsFilterState = {
  period: 'all',
  search: '',
  employeeId: '',
  role: 'ALL',
  type: 'ALL',
  method: 'ALL',
  dateFrom: '',
  dateTo: '',
};

export function TransactionsReportsSection({
  orders,
  treasuryEntries,
}: TransactionsReportsSectionProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  const [employees, setEmployees] = useState<Employee[]>(getEmployeesList);
  const [activeTab, setActiveTab] = useState<ReportsTab>('employees');
  const [draftFilters, setDraftFilters] =
    useState<ReportsFilterState>(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<ReportsFilterState>(INITIAL_FILTERS);
  const [detailRow, setDetailRow] = useState<EmployeeReportRow | null>(null);

  useEffect(() => {
    const syncEmployees = () => setEmployees(getEmployeesList());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === EMPLOYEES_STORAGE_KEY || e.key === null) {
        syncEmployees();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleSelectPeriod = (preset: ReportPeriodPreset) => {
    const { from, to } = getPeriodDateRange(preset);
    const next: ReportsFilterState = {
      ...draftFilters,
      period: preset,
      dateFrom: from,
      dateTo: to,
    };
    setDraftFilters(next);
    setAppliedFilters(next);
  };

  const handleClearFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
  };

  const { rows: employeeRows, summary } = useMemo(
    () => buildEmployeeReports(employees, orders, treasuryEntries, appliedFilters),
    [employees, orders, treasuryEntries, appliedFilters]
  );

  const journalItems = useMemo(() => {
    const all = buildJournalItems(orders, treasuryEntries, employees);
    return filterJournalItems(all, appliedFilters);
  }, [orders, treasuryEntries, employees, appliedFilters]);

  const totalsRow = useMemo(() => {
    return employeeRows.reduce(
      (acc, r) => ({
        worksCount: acc.worksCount + r.worksCount,
        worksTotalAmount: acc.worksTotalAmount + r.worksTotalAmount,
        generatedProfit: acc.generatedProfit + r.generatedProfit,
        receivedMoney: acc.receivedMoney + r.receivedMoney,
        cashOpsCount: acc.cashOpsCount + r.cashOpsCount,
        cashIncome: acc.cashIncome + r.cashIncome,
        cashExpense: acc.cashExpense + r.cashExpense,
        netResult: acc.netResult + r.netResult,
      }),
      {
        worksCount: 0,
        worksTotalAmount: 0,
        generatedProfit: 0,
        receivedMoney: 0,
        cashOpsCount: 0,
        cashIncome: 0,
        cashExpense: 0,
        netResult: 0,
      }
    );
  }, [employeeRows]);

  const periodPresets: ReportPeriodPreset[] = [
    'all',
    'today',
    'yesterday',
    'this_week',
    'this_month',
    'last_month',
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-4 shadow-2xs">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
            {c.title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{c.subtitle}</p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportReportsCsv(employeeRows)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-wide text-emerald-700 uppercase transition-colors hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>{c.exportCsv}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            <span>{c.printBtn}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-emerald-500 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              {c.kpiIncome}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-emerald-600 tabular-nums">
            {formatSpaceNumber(summary.cashIncome)} UZS
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-rose-500 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              {c.kpiExpense}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-rose-600 tabular-nums">
            {formatSpaceNumber(summary.cashExpense)} UZS
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-sky-500 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              {c.kpiBalance}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Scale className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-slate-900 tabular-nums">
            {formatSpaceNumber(summary.netBalance)} UZS
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 border-l-4 border-l-amber-500 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              {c.kpiWorks}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-extrabold text-slate-900 tabular-nums">
            {summary.totalWorksCount} ta
          </p>
        </div>
      </div>

      {/* Period Buttons & Filters Panel */}
      <div className="no-print space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
              {c.periodLabel}
            </span>
            {periodPresets.map((preset) => {
              const active = appliedFilters.period === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectPeriod(preset)}
                  className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  {c.periods[preset]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-rose-600"
          >
            <FilterX className="h-3.5 w-3.5" />
            <span>{c.clearFilters}</span>
          </button>
        </div>

        {/* Filter Inputs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {c.searchLabel}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }))
                }
                placeholder={c.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-8.5 text-xs text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {c.employeeLabel}
            </label>
            <select
              value={draftFilters.employeeId}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  employeeId: e.target.value,
                }))
              }
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
            >
              <option value="">{c.allEmployees}</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {c.typeLabel}
            </label>
            <select
              value={draftFilters.type}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  type: e.target.value as ReportTypeFilter,
                }))
              }
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
            >
              <option value="ALL">{c.allTypes}</option>
              <option value="income">{c.typeIncome}</option>
              <option value="expense">{c.typeExpense}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {c.methodLabel}
            </label>
            <select
              value={draftFilters.method}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  method: e.target.value as ReportMethodFilter,
                }))
              }
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
            >
              <option value="ALL">{c.allMethods}</option>
              <option value="cash">{c.cash}</option>
              <option value="card">{c.card}</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {c.dateFrom}
            </label>
            <input
              type="date"
              value={draftFilters.dateFrom}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  dateFrom: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                {c.dateTo}
              </label>
              <input
                type="date"
                value={draftFilters.dateTo}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    dateTo: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="button"
              onClick={handleApplyFilters}
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
            >
              {c.applyBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs + Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-4 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('employees')}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
              activeTab === 'employees'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {c.tabEmployees}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
              activeTab === 'journal'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {c.tabJournal} ({journalItems.length})
          </button>
        </div>

        {activeTab === 'employees' ? (
          <div className="p-4 sm:p-5">
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-slate-700 uppercase">
              {c.tableTitle}
            </h3>

            <div className="w-full">
              <table className="w-full table-auto border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] leading-tight font-extrabold tracking-tight text-slate-500 uppercase">
                    <th className="px-1.5 py-2.5">XODIM</th>
                    <th className="px-1.5 py-2.5">LAVOZIM</th>
                    <th className="px-1.5 py-2.5 text-right">ISHLAR (SONI)</th>
                    <th className="px-1.5 py-2.5 text-right">
                      ISHLAR UMUMIY SUMMASI
                    </th>
                    <th className="px-1.5 py-2.5 text-right">
                      KELTIRGAN DAROMADI
                    </th>
                    <th className="px-1.5 py-2.5 text-right">OLGAN PULLARI</th>
                    <th className="px-1.5 py-2.5 text-right">KASSA AMALLARI</th>
                    <th className="px-1.5 py-2.5 text-right">KASSA KIRIMI</th>
                    <th className="px-1.5 py-2.5 text-right">KASSA CHIQIMI</th>
                    <th className="px-1.5 py-2.5 text-right">SOF NATIJA</th>
                    <th className="no-print px-1.5 py-2.5 text-center">
                      AMALLAR
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employeeRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={11}
                        className="px-4 py-10 text-center text-xs text-slate-400"
                      >
                        {c.emptyEmployees}
                      </td>
                    </tr>
                  ) : (
                    employeeRows.map((row) => (
                      <tr
                        key={row.employee.id}
                        className="hover:bg-emerald-50/20"
                      >
                        <td
                          title={row.employee.fullName}
                          className="max-w-[140px] truncate px-1.5 py-2.5 font-bold text-slate-900"
                        >
                          {row.employee.fullName}
                        </td>
                        <td className="px-1.5 py-2.5 whitespace-nowrap">
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-700">
                            {row.employee.role}
                          </span>
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-slate-700 tabular-nums">
                          {row.worksCount}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-slate-900 tabular-nums">
                          {formatSpaceNumber(row.worksTotalAmount)}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-emerald-600 tabular-nums">
                          {formatSpaceNumber(row.generatedProfit)}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-amber-600 tabular-nums">
                          {formatSpaceNumber(row.receivedMoney)}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-slate-700 tabular-nums">
                          {row.cashOpsCount}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-emerald-600 tabular-nums">
                          {formatSpaceNumber(row.cashIncome)}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-rose-600 tabular-nums">
                          {formatSpaceNumber(row.cashExpense)}
                        </td>
                        <td className="px-1.5 py-2.5 text-right font-extrabold whitespace-nowrap text-slate-900 tabular-nums">
                          {formatSpaceNumber(row.netResult)}
                        </td>
                        <td className="no-print px-1.5 py-2.5 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setDetailRow(row)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-100"
                            >
                              <Eye className="h-3 w-3" />
                              <span>{c.viewBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadEmployeeReportPdf(row)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                            >
                              <FileDown className="h-3 w-3" />
                              <span>{c.pdfBtn}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {employeeRows.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50/90 text-[11px] font-extrabold text-slate-900">
                      <td colSpan={2} className="px-1.5 py-2.5 uppercase">
                        {c.totalRow}
                      </td>
                      <td className="px-1.5 py-2.5 text-right tabular-nums">
                        {totalsRow.worksCount}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap tabular-nums">
                        {formatSpaceNumber(totalsRow.worksTotalAmount)}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-emerald-600 tabular-nums">
                        {formatSpaceNumber(totalsRow.generatedProfit)}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-amber-600 tabular-nums">
                        {formatSpaceNumber(totalsRow.receivedMoney)}
                      </td>
                      <td className="px-1.5 py-2.5 text-right tabular-nums">
                        {totalsRow.cashOpsCount}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-emerald-600 tabular-nums">
                        {formatSpaceNumber(totalsRow.cashIncome)}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-rose-600 tabular-nums">
                        {formatSpaceNumber(totalsRow.cashExpense)}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap tabular-nums">
                        {formatSpaceNumber(totalsRow.netResult)}
                      </td>
                      <td className="no-print px-1.5 py-2.5" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                    <th className="px-3 py-3">Sana / Vaqt</th>
                    <th className="px-3 py-3">Kod</th>
                    <th className="px-3 py-3">Turi</th>
                    <th className="px-3 py-3">Tavsif</th>
                    <th className="px-3 py-3">Xodim</th>
                    <th className="px-3 py-3">To&apos;lov usuli</th>
                    <th className="px-3 py-3 text-right">Summa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {journalItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-xs text-slate-400"
                      >
                        {c.emptyJournal}
                      </td>
                    </tr>
                  ) : (
                    journalItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 whitespace-nowrap text-slate-500">
                          {item.date} · {item.time}
                        </td>
                        <td className="px-3 py-3 font-mono font-bold whitespace-nowrap text-slate-700">
                          {item.code}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                              item.type === 'income'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.type === 'transfer'
                                  ? 'bg-sky-50 text-sky-700'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {item.typeLabel}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-medium text-slate-800">
                          {item.description}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-slate-700">
                          {item.employeeName}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-slate-600">
                          {item.methodLabel}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-extrabold whitespace-nowrap tabular-nums ${
                            item.type === 'income'
                              ? 'text-emerald-600'
                              : item.type === 'transfer'
                                ? 'text-sky-600'
                                : 'text-rose-600'
                          }`}
                        >
                          {item.type === 'income'
                            ? '+'
                            : item.type === 'expense'
                              ? '-'
                              : ''}
                          {formatSpaceNumber(item.amount)} UZS
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {detailRow && (
        <EmployeeReportDetailModal
          row={detailRow}
          onClose={() => setDetailRow(null)}
        />
      )}
    </div>
  );
}
