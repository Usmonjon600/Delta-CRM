import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileDown,
  FileSpreadsheet,
  FileText,
  FilterX,
  Printer,
  Scale,
  Search,
  Users,
  X,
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
  const [selectedJournalEmployee, setSelectedJournalEmployee] =
    useState<Employee | null>(null);
  const [journalPage, setJournalPage] = useState(1);
  const journalContainerRef = useRef<HTMLDivElement | null>(null);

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
    setJournalPage(1);
  };

  const handleClearFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setJournalPage(1);
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setJournalPage(1);
  };

  const { rows: employeeRows, summary } = useMemo(
    () => buildEmployeeReports(employees, orders, treasuryEntries, appliedFilters),
    [employees, orders, treasuryEntries, appliedFilters]
  );

  const journalItems = useMemo(() => {
    const all = buildJournalItems(orders, treasuryEntries, employees);
    return filterJournalItems(all, appliedFilters);
  }, [orders, treasuryEntries, employees, appliedFilters]);

  const displayedJournalItems = useMemo(() => {
    if (!selectedJournalEmployee) return journalItems;
    const empId = selectedJournalEmployee.id;
    const empName = selectedJournalEmployee.fullName.trim().toLowerCase();
    return journalItems.filter((item) => {
      if (selectedJournalEmployee.role === 'CASHIER') {
        return (
          item.cashierId === empId ||
          item.employeeId === empId ||
          (item.cashierName &&
            item.cashierName.trim().toLowerCase() === empName) ||
          item.employeeName.trim().toLowerCase() === empName
        );
      }
      if (selectedJournalEmployee.role === 'OPERATOR') {
        return (
          item.operatorId === empId ||
          item.employeeId === empId ||
          (item.operatorName &&
            item.operatorName.trim().toLowerCase() === empName) ||
          item.employeeName.trim().toLowerCase() === empName
        );
      }
      return (
        item.employeeId === empId ||
        item.cashierId === empId ||
        item.operatorId === empId ||
        item.employeeName.trim().toLowerCase() === empName
      );
    });
  }, [journalItems, selectedJournalEmployee]);

  const JOURNAL_PAGE_SIZE = 50;
  const totalJournalItems = displayedJournalItems.length;
  const totalJournalPages = Math.max(
    1,
    Math.ceil(totalJournalItems / JOURNAL_PAGE_SIZE)
  );
  const safeJournalPage = Math.min(Math.max(1, journalPage), totalJournalPages);
  const journalStartIdx = (safeJournalPage - 1) * JOURNAL_PAGE_SIZE;
  const paginatedJournalItems = useMemo(
    () =>
      displayedJournalItems.slice(
        journalStartIdx,
        journalStartIdx + JOURNAL_PAGE_SIZE
      ),
    [displayedJournalItems, journalStartIdx]
  );
  const showingFrom = totalJournalItems === 0 ? 0 : journalStartIdx + 1;
  const showingTo = Math.min(
    journalStartIdx + JOURNAL_PAGE_SIZE,
    totalJournalItems
  );

  const paginationPages = useMemo(() => {
    if (totalJournalPages <= 7) {
      return Array.from({ length: totalJournalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (safeJournalPage > 3) pages.push('ellipsis');
    const start = Math.max(2, safeJournalPage - 1);
    const end = Math.min(totalJournalPages - 1, safeJournalPage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    if (safeJournalPage < totalJournalPages - 2) pages.push('ellipsis');
    pages.push(totalJournalPages);
    return pages;
  }, [safeJournalPage, totalJournalPages]);

  const handleJournalPageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalJournalPages);
    setJournalPage(clamped);
    journalContainerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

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
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-4 pt-3">
          <button
            type="button"
            onClick={() => setActiveTab('employees')}
            className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
              activeTab === 'employees'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{c.tabEmployees}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                activeTab === 'employees'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-600 text-white'
              }`}
            >
              {employeeRows.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-extrabold tracking-wide uppercase transition-colors ${
              activeTab === 'journal'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{c.tabJournal}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                activeTab === 'journal'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-600 text-white'
              }`}
            >
              {journalItems.length}
            </span>
          </button>
        </div>

        {activeTab === 'employees' ? (
          <div className="p-4 sm:p-5">
            <div className="mb-4 flex flex-col justify-between gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-end">
              <div>
                <h3 className="text-xs font-extrabold tracking-wider text-slate-800 uppercase sm:text-sm">
                  {c.tableTitle}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Har bir xodimning qilgan ishlari soni, hajmi, keltirgan daromadi, olgan pullari va PDF hisoboti
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                Davr:{' '}
                <span className="ml-1 font-bold text-slate-800">
                  {appliedFilters.dateFrom || appliedFilters.dateTo
                    ? `${appliedFilters.dateFrom || '...'} - ${appliedFilters.dateTo || '...'}`
                    : appliedFilters.period === 'all'
                      ? 'Boshidan - Hozirgacha'
                      : c.periods[appliedFilters.period]}
                </span>
              </span>
            </div>

            <div className="custom-scrollbar w-full overflow-x-auto">
              <table className="w-full table-auto border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] leading-tight font-extrabold tracking-tight text-slate-500 uppercase">
                    <th className="px-2 py-2.5">XODIM</th>
                    <th className="px-1.5 py-2.5">LAVOZIM</th>
                    <th className="px-1.5 py-2.5 text-right">ISHLAR (SONI)</th>
                    <th className="px-1.5 py-2.5 text-right">
                      ISHLAR UMUMIY SUMMASI
                    </th>
                    <th className="px-1.5 py-2.5 text-right">
                      KELTIRGAN DAROMADI
                    </th>
                    <th className="px-1.5 py-2.5 text-right">OLGAN PULLARI</th>
                    <th className="px-1.5 py-2.5 text-center">KASSA AMALLARI</th>
                    <th className="px-1.5 py-2.5 text-right">KASSA KIRIMI</th>
                    <th className="px-1.5 py-2.5 text-right">KASSA CHIQIMI</th>
                    <th className="px-1.5 py-2.5 text-right">SOF NATIJA</th>
                    <th className="no-print px-2 py-2.5 text-center">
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
                    employeeRows.map((row) => {
                      const initials = row.employee.fullName
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? '')
                        .join('');
                      const roleLabel =
                        row.employee.role === 'CASHIER'
                          ? 'KASSIR'
                          : row.employee.role;
                      const roleBadgeClass =
                        row.employee.role === 'CASHIER'
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : row.employee.role === 'OPERATOR'
                            ? 'border-sky-200 bg-sky-50 text-sky-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700';

                      return (
                        <tr
                          key={row.employee.id}
                          className="transition-colors hover:bg-emerald-50/20"
                        >
                          <td className="px-2 py-2.5">
                            <div className="flex items-center gap-2">
                              {row.employee.avatarUrl ? (
                                <img
                                  src={row.employee.avatarUrl}
                                  alt={row.employee.fullName}
                                  className="h-7 w-7 shrink-0 rounded-full border border-slate-200 object-cover object-center"
                                />
                              ) : (
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-[10px] font-bold text-emerald-700">
                                  {initials || 'X'}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p
                                  title={row.employee.fullName}
                                  className="max-w-[140px] truncate font-bold text-slate-900"
                                >
                                  {row.employee.fullName}
                                </p>
                                <p className="font-mono text-[9.5px] text-slate-400">
                                  ID: #{row.employee.code}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-1.5 py-2.5 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-md border px-1.5 py-0.5 text-[9.5px] font-bold ${roleBadgeClass}`}
                            >
                              {roleLabel}
                            </span>
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-slate-700 tabular-nums">
                            {row.worksCount > 0 ? `${row.worksCount} ta` : '—'}
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-sky-700 tabular-nums">
                            {formatSpaceNumber(row.worksTotalAmount)} UZS
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-emerald-600 tabular-nums">
                            {row.generatedProfit > 0 ? '+' : ''}
                            {formatSpaceNumber(row.generatedProfit)} UZS
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-semibold whitespace-nowrap text-rose-600 tabular-nums">
                            {row.receivedMoney > 0 ? '-' : ''}
                            {formatSpaceNumber(row.receivedMoney)} UZS
                          </td>
                          <td className="px-1.5 py-2.5 text-center whitespace-nowrap">
                            <span className="inline-flex rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 tabular-nums">
                              {row.cashOpsCount} ta
                            </span>
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-emerald-600 tabular-nums">
                            {row.cashIncome > 0 ? '+' : ''}
                            {formatSpaceNumber(row.cashIncome)} UZS
                          </td>
                          <td className="px-1.5 py-2.5 text-right font-bold whitespace-nowrap text-rose-600 tabular-nums">
                            {row.cashExpense > 0 ? '-' : ''}
                            {formatSpaceNumber(row.cashExpense)} UZS
                          </td>
                          <td
                            className={`px-1.5 py-2.5 text-right font-extrabold whitespace-nowrap tabular-nums ${
                              row.netResult < 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {row.netResult > 0 ? '+' : ''}
                            {formatSpaceNumber(row.netResult)} UZS
                          </td>
                          <td className="no-print px-2 py-2.5 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedJournalEmployee(row.employee);
                                  setJournalPage(1);
                                  setActiveTab('journal');
                                }}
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
                      );
                    })
                  )}
                </tbody>
                {employeeRows.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50/90 text-[11px] font-extrabold text-slate-900">
                      <td colSpan={2} className="px-2 py-2.5 uppercase">
                        {c.totalRow}
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap tabular-nums">
                        {totalsRow.worksCount} ta
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-sky-700 tabular-nums">
                        {formatSpaceNumber(totalsRow.worksTotalAmount)} UZS
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-emerald-600 tabular-nums">
                        {totalsRow.generatedProfit > 0 ? '+' : ''}
                        {formatSpaceNumber(totalsRow.generatedProfit)} UZS
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-rose-600 tabular-nums">
                        {totalsRow.receivedMoney > 0 ? '-' : ''}
                        {formatSpaceNumber(totalsRow.receivedMoney)} UZS
                      </td>
                      <td className="px-1.5 py-2.5 text-center whitespace-nowrap tabular-nums">
                        {totalsRow.cashOpsCount} ta
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-emerald-600 tabular-nums">
                        {totalsRow.cashIncome > 0 ? '+' : ''}
                        {formatSpaceNumber(totalsRow.cashIncome)} UZS
                      </td>
                      <td className="px-1.5 py-2.5 text-right whitespace-nowrap text-rose-600 tabular-nums">
                        {totalsRow.cashExpense > 0 ? '-' : ''}
                        {formatSpaceNumber(totalsRow.cashExpense)} UZS
                      </td>
                      <td
                        className={`px-1.5 py-2.5 text-right whitespace-nowrap tabular-nums ${
                          totalsRow.netResult < 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {totalsRow.netResult > 0 ? '+' : ''}
                        {formatSpaceNumber(totalsRow.netResult)} UZS
                      </td>
                      <td className="no-print px-2 py-2.5" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        ) : (
          <div ref={journalContainerRef} className="p-4 sm:p-5">
            {selectedJournalEmployee && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-emerald-800">
                    Tanlangan xodim:
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {selectedJournalEmployee.fullName} (
                    {selectedJournalEmployee.role === 'CASHIER'
                      ? 'KASSIR'
                      : selectedJournalEmployee.role}
                    )
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                    ({displayedJournalItems.length} ta yozuv)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedJournalEmployee(null);
                    setJournalPage(1);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Barchasini ko&apos;rsatish</span>
                </button>
              </div>
            )}

            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                    <th className="px-3 py-3">SANA / VAQT</th>
                    <th className="px-3 py-3">HODIM / KASSIR</th>
                    <th className="px-3 py-3">OPERATOR</th>
                    <th className="px-3 py-3">TURI</th>
                    <th className="px-3 py-3 text-right">MIQDOR (UZS)</th>
                    <th className="px-3 py-3">IZOH / SHARTNOMA</th>
                    <th className="no-print px-3 py-3 text-center">PRINT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedJournalItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-xs text-slate-400"
                      >
                        {c.emptyJournal}
                      </td>
                    </tr>
                  ) : (
                    paginatedJournalItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 whitespace-nowrap text-slate-500 tabular-nums">
                          {item.date} · {item.time}
                        </td>
                        <td className="px-3 py-3 font-semibold whitespace-nowrap text-slate-800">
                          {item.cashierName || item.employeeName}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-slate-700">
                          {item.operatorName || '—'}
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
                        <td className="px-3 py-3 font-medium text-slate-700">
                          <span className="mr-1.5 font-mono text-[11px] font-bold text-slate-500">
                            {item.code}
                          </span>
                          <span>{item.description}</span>
                        </td>
                        <td className="no-print px-3 py-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            title="Chop etish"
                            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalJournalItems > JOURNAL_PAGE_SIZE && (
              <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {showingFrom}–{showingTo} / {totalJournalItems} ta natija
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeJournalPage <= 1}
                    onClick={() => handleJournalPageChange(safeJournalPage - 1)}
                    aria-label="Oldingi sahifa"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {paginationPages.map((p, idx) =>
                    p === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1.5 text-xs font-semibold text-slate-400"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleJournalPageChange(p)}
                        className={`inline-flex h-8 min-w-[32px] cursor-pointer items-center justify-center rounded-lg border px-2 text-xs font-bold tabular-nums transition-colors ${
                          p === safeJournalPage
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={safeJournalPage >= totalJournalPages}
                    onClick={() => handleJournalPageChange(safeJournalPage + 1)}
                    aria-label="Keyingi sahifa"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
