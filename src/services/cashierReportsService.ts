import { jsPDF } from 'jspdf';
import type { OperatorOrder } from './operatorService';
import {
  formatSpaceNumber,
  isApprovedTreasuryEntry,
  type TreasuryEntry,
} from './treasuryService';
import type { Employee } from '../types/employees';

export type ReportPeriodPreset =
  | 'all'
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'this_month'
  | 'last_month';

export type ReportRoleFilter = 'ALL' | 'ADMIN' | 'CASHIER' | 'OPERATOR';
export type ReportTypeFilter = 'ALL' | 'income' | 'expense';
export type ReportMethodFilter = 'ALL' | 'cash' | 'card';

export interface ReportsFilterState {
  period: ReportPeriodPreset;
  search: string;
  employeeId: string;
  role: ReportRoleFilter;
  type: ReportTypeFilter;
  method: ReportMethodFilter;
  dateFrom: string;
  dateTo: string;
}

export interface JournalTransactionItem {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  source: 'order' | 'manual';
  code: string;
  type: 'income' | 'expense' | 'transfer' | 'rejected';
  typeLabel: string;
  description: string;
  employeeId?: string;
  employeeName: string;
  employeeRole: string;
  cashierId?: string;
  cashierName?: string;
  operatorId?: string;
  operatorName?: string;
  method: 'cash' | 'card' | 'debt';
  methodLabel: string;
  amount: number;
  profitAmount: number;
  statusLabel: string;
}

export interface EmployeeReportRow {
  employee: Employee;
  worksCount: number;
  worksTotalAmount: number;
  generatedProfit: number;
  receivedMoney: number;
  cashOpsCount: number;
  cashIncome: number;
  cashExpense: number;
  netResult: number;
  relatedOrders: OperatorOrder[];
  relatedEntries: TreasuryEntry[];
}

export interface ReportsSummaryTotals {
  cashIncome: number;
  cashExpense: number;
  netBalance: number;
  totalWorksCount: number;
}

function toDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPeriodDateRange(preset: ReportPeriodPreset): {
  from: string;
  to: string;
} {
  const now = new Date();
  const today = toDateKey(now);

  switch (preset) {
    case 'all':
      return { from: '', to: '' };
    case 'today':
      return { from: today, to: today };
    case 'yesterday': {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      const yKey = toDateKey(y);
      return { from: yKey, to: yKey };
    }
    case 'this_week': {
      const dayOfWeek = now.getDay();
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = new Date(now);
      monday.setDate(now.getDate() - diffToMonday);
      return { from: toDateKey(monday), to: today };
    }
    case 'this_month': {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: toDateKey(firstDay), to: today };
    }
    case 'last_month': {
      const firstLast = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastLast = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: toDateKey(firstLast), to: toDateKey(lastLast) };
    }
  }
}

function matchesDateRange(dateStr: string, from: string, to: string): boolean {
  if (from && dateStr < from) return false;
  if (to && dateStr > to) return false;
  return true;
}

export function buildJournalItems(
  orders: OperatorOrder[],
  entries: TreasuryEntry[],
  employees: Employee[]
): JournalTransactionItem[] {
  const empById = new Map(employees.map((e) => [e.id, e]));
  const empByName = new Map(
    employees.map((e) => [e.fullName.toLowerCase(), e])
  );

  const orderItems: JournalTransactionItem[] = orders
    .filter((o) => o.approvalStatus !== 'PENDING')
    .map((o) => {
      const emp = empById.get(o.operatorId);
      const servicesSummary = o.services
        .map((s) =>
          s.mixedDetails ? `${s.category} (${s.mixedDetails})` : s.category
        )
        .filter(Boolean)
        .join(', ');
      const isApproved = o.approvalStatus === 'APPROVED';
      const method: 'cash' | 'card' | 'debt' =
        o.paymentMethod === 'Qarzga' ? 'debt' : 'cash';

      return {
        id: `ord-${o.id}`,
        date: o.createdDate,
        time: o.createdAt || '—',
        source: 'order',
        code: `#${o.orderCode}`,
        type: isApproved ? 'income' : 'rejected',
        typeLabel: isApproved ? 'KIRIM' : 'RAD ETILDI',
        description: `${o.clientName}${servicesSummary ? ` · ${servicesSummary}` : ''}`,
        employeeId: o.operatorId,
        employeeName: emp?.fullName ?? o.operatorName,
        employeeRole: emp?.role ?? 'OPERATOR',
        operatorId: o.operatorId,
        operatorName: emp?.fullName ?? o.operatorName,
        cashierName: '—',
        method,
        methodLabel: o.paymentMethod,
        amount: Number(o.totalAmount) || 0,
        profitAmount: isApproved && o.paymentMethod !== 'Qarzga' ? Number(o.profitAmount) || 0 : 0,
        statusLabel: isApproved ? 'TASDIQLANDI' : 'RAD ETILDI',
      };
    });

  const entryItems: JournalTransactionItem[] = entries
    .filter(isApprovedTreasuryEntry)
    .map((e) => {
    const targetEmp = e.selectedEmployeeId
      ? empById.get(e.selectedEmployeeId)
      : e.selectedEmployeeName
        ? empByName.get(e.selectedEmployeeName.toLowerCase())
        : undefined;

    let cashierEmp = e.cashierId
      ? empById.get(e.cashierId)
      : e.cashierCode
        ? employees.find((x) => x.code === e.cashierCode)
        : e.cashierName
          ? empByName.get(e.cashierName.toLowerCase())
          : undefined;
    if (!cashierEmp && e.cashierName?.trim().toLowerCase() === 'nilufar alimova') {
      cashierEmp = employees.find((x) => x.role === 'CASHIER');
    }

    const resolvedCashierName = cashierEmp?.fullName || e.cashierName || 'Kassir';
    const resolvedTargetName = targetEmp?.fullName || e.selectedEmployeeName;
    const actorName = resolvedTargetName || resolvedCashierName;
    const actorRole = targetEmp?.role ?? cashierEmp?.role ?? 'CASHIER';

    return {
      id: `trs-${e.id}`,
      date: e.date,
      time: e.time || '—',
      source: 'manual',
      code: e.id.slice(0, 10).toUpperCase(),
      type: e.type,
      typeLabel:
        e.type === 'income'
          ? 'KIRIM'
          : e.type === 'transfer'
            ? "O'TKAZMA"
            : 'CHIQIM',
      description:
        e.description && e.description !== e.operationType
          ? `${e.operationType} — ${e.description}`
          : e.operationType,
      employeeId: e.selectedEmployeeId || targetEmp?.id || cashierEmp?.id,
      employeeName: actorName,
      employeeRole: actorRole,
      cashierId: cashierEmp?.id ?? e.cashierId,
      cashierName: resolvedCashierName,
      operatorId: targetEmp?.id ?? e.selectedEmployeeId,
      operatorName: resolvedTargetName || '—',
      method: e.method,
      methodLabel:
        e.type === 'transfer'
          ? 'Naqd -> Karta'
          : e.method === 'cash'
            ? 'Naqd'
            : 'Karta',
      amount: Number(e.amount) || 0,
      profitAmount:
        e.type === 'income'
          ? Number(e.amount) || 0
          : e.type === 'expense'
            ? -(Number(e.amount) || 0)
            : 0,
      statusLabel:
        e.type === 'income'
          ? 'KIRIM'
          : e.type === 'transfer'
            ? "O'TKAZMA"
            : 'CHIQIM',
    };
  });

  return [...entryItems, ...orderItems].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return b.time.localeCompare(a.time);
  });
}

export function filterJournalItems(
  items: JournalTransactionItem[],
  filters: ReportsFilterState
): JournalTransactionItem[] {
  const q = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (!matchesDateRange(item.date, filters.dateFrom, filters.dateTo)) {
      return false;
    }
    if (filters.employeeId && item.employeeId !== filters.employeeId) {
      return false;
    }
    if (filters.role !== 'ALL' && item.employeeRole !== filters.role) {
      return false;
    }
    if (filters.type !== 'ALL' && item.type !== filters.type) {
      return false;
    }
    if (filters.method !== 'ALL' && item.method !== filters.method) {
      return false;
    }
    if (q) {
      const hay =
        `${item.code} ${item.description} ${item.employeeName} ${item.typeLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function buildEmployeeReports(
  employees: Employee[],
  orders: OperatorOrder[],
  entries: TreasuryEntry[],
  filters: ReportsFilterState
): {
  rows: EmployeeReportRow[];
  summary: ReportsSummaryTotals;
} {
  const q = filters.search.trim().toLowerCase();

  const dateFilteredOrders = orders.filter(
    (o) =>
      o.approvalStatus !== 'PENDING' &&
      matchesDateRange(o.createdDate, filters.dateFrom, filters.dateTo)
  );
  const dateFilteredEntries = entries.filter(
    (e) =>
      isApprovedTreasuryEntry(e) &&
      matchesDateRange(e.date, filters.dateFrom, filters.dateTo)
  );

  const visibleEmployees = employees.filter((emp) => {
    if (filters.employeeId && emp.id !== filters.employeeId) return false;
    if (filters.role !== 'ALL' && emp.role !== filters.role) return false;
    if (q) {
      const empMatch =
        emp.fullName.toLowerCase().includes(q) ||
        emp.code.toLowerCase().includes(q);
      const hasMatchingOrder = dateFilteredOrders.some(
        (o) =>
          o.operatorId === emp.id &&
          (`${o.orderCode} ${o.clientName}`.toLowerCase().includes(q))
      );
      const hasMatchingEntry = dateFilteredEntries.some(
        (e) =>
          (e.selectedEmployeeId === emp.id ||
            e.cashierName?.toLowerCase() === emp.fullName.toLowerCase()) &&
          `${e.operationType} ${e.description}`.toLowerCase().includes(q)
      );
      if (!empMatch && !hasMatchingOrder && !hasMatchingEntry) return false;
    }
    return true;
  });

  const rows: EmployeeReportRow[] = visibleEmployees.map((emp) => {
    const relatedOrders = dateFilteredOrders.filter(
      (o) => o.operatorId === emp.id
    );
    const approvedPaidOrders = relatedOrders.filter(
      (o) => o.approvalStatus === 'APPROVED' && o.paymentMethod !== 'Qarzga'
    );

    const worksCount = relatedOrders.filter(
      (o) => o.approvalStatus === 'APPROVED'
    ).length;
    const worksTotalAmount = approvedPaidOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    const generatedProfit = approvedPaidOrders.reduce(
      (sum, o) => sum + (Number(o.profitAmount) || 0),
      0
    );

    const relatedEntries = dateFilteredEntries.filter(
      (e) =>
        e.selectedEmployeeId === emp.id ||
        (!e.selectedEmployeeId &&
          e.cashierName?.toLowerCase() === emp.fullName.toLowerCase())
    );

    const receivedMoney = dateFilteredEntries
      .filter(
        (e) =>
          e.selectedEmployeeId === emp.id &&
          (e.operationType === 'Oylik Berish (Salary)' ||
            e.operationType === 'Avans (Commission)' ||
            e.operationType === 'Qarz Berish (Loan)')
      )
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const cashEntries = dateFilteredEntries.filter(
      (e) => e.cashierName?.toLowerCase() === emp.fullName.toLowerCase()
    );
    const entryIncome = cashEntries
      .filter((e) => e.type === 'income')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const entryExpense = cashEntries
      .filter((e) => e.type === 'expense')
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const cashIncome = worksTotalAmount + entryIncome;
    const cashExpense = entryExpense;
    const cashOpsCount = worksCount + cashEntries.length;
    const netResult = generatedProfit + entryIncome - entryExpense;

    return {
      employee: emp,
      worksCount,
      worksTotalAmount,
      generatedProfit,
      receivedMoney,
      cashOpsCount,
      cashIncome,
      cashExpense,
      netResult,
      relatedOrders,
      relatedEntries,
    };
  });

  // Global summary matching G'azna logic over the filtered period
  const approvedPaidAll = dateFilteredOrders.filter(
    (o) => o.approvalStatus === 'APPROVED' && o.paymentMethod !== 'Qarzga'
  );
  const ordersIncome = approvedPaidAll.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );
  const ordersProfit = approvedPaidAll.reduce(
    (sum, o) => sum + (Number(o.profitAmount) || 0),
    0
  );
  const entriesIncome = dateFilteredEntries
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const entriesExpense = dateFilteredEntries
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  return {
    rows,
    summary: {
      cashIncome: ordersIncome + entriesIncome,
      cashExpense: entriesExpense,
      netBalance: entriesIncome - entriesExpense + ordersProfit,
      totalWorksCount: dateFilteredOrders.filter(
        (o) => o.approvalStatus === 'APPROVED'
      ).length,
    },
  };
}

export function exportReportsCsv(rows: EmployeeReportRow[]): void {
  const headers = [
    'XODIM',
    'LAVOZIM',
    'ISHLAR (SONI)',
    'ISHLAR UMUMIY SUMMASI',
    'KELTIRGAN DAROMADI',
    'OLGAN PULLARI',
    'KASSA AMALLARI',
    'KASSA KIRIMI',
    'KASSA CHIQIMI',
    'SOF NATIJA',
  ];

  const lines = rows.map((r) =>
    [
      `"${r.employee.fullName.replace(/"/g, '""')}"`,
      r.employee.role,
      r.worksCount,
      r.worksTotalAmount,
      r.generatedProfit,
      r.receivedMoney,
      r.cashOpsCount,
      r.cashIncome,
      r.cashExpense,
      r.netResult,
    ].join(',')
  );

  const csvContent = `\uFEFF${headers.join(',')}\n${lines.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `xodimlar-hisoboti-${toDateKey(new Date())}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function cleanPdf(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192/g, '->');
}

export function downloadEmployeeReportPdf(row: EmployeeReportRow): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const todayKey = toDateKey(new Date());
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(24, 24, 27);
  doc.text('XODIM SHAXSIY HISOBOTI', pageWidth / 2, y, { align: 'center' });

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(82, 82, 91);
  doc.text(`Sana: ${todayKey} | DELTA Xizmatlar`, pageWidth / 2, y, {
    align: 'center',
  });

  y += 6;
  doc.setDrawColor(24, 24, 27);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);

  y += 9;
  doc.setFillColor(244, 244, 245);
  doc.setDrawColor(212, 212, 216);
  doc.rect(margin, y, contentWidth, 44, 'FD');

  const writeLine = (label: string, val: string, ly: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(24, 24, 27);
    doc.text(`${label}:`, margin + 4, ly);
    const w = doc.getTextWidth(`${label}: `);
    doc.setFont('helvetica', 'normal');
    doc.text(cleanPdf(val), margin + 4 + w, ly);
  };

  writeLine('Xodim', `${row.employee.fullName} (${row.employee.role})`, y + 7);
  writeLine('Ishlar soni', `${row.worksCount} ta`, y + 13);
  writeLine(
    'Ishlar umumiy summasi',
    `${formatSpaceNumber(row.worksTotalAmount)} UZS`,
    y + 19
  );
  writeLine(
    'Keltirgan daromadi',
    `${formatSpaceNumber(row.generatedProfit)} UZS`,
    y + 25
  );
  writeLine(
    'Olgan pullari',
    `${formatSpaceNumber(row.receivedMoney)} UZS`,
    y + 31
  );
  writeLine(
    'Kassa kirimi / chiqimi',
    `+${formatSpaceNumber(row.cashIncome)} / -${formatSpaceNumber(row.cashExpense)} UZS`,
    y + 37
  );

  y += 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('SOF NATIJA:', margin, y);
  doc.setTextColor(21, 128, 61);
  doc.text(`${formatSpaceNumber(row.netResult)} UZS`, margin + 30, y);

  if (row.relatedOrders.length > 0) {
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(24, 24, 27);
    doc.text(
      `BUYURTMALAR / XIZMATLAR (${row.relatedOrders.length})`,
      margin,
      y
    );
    y += 5;

    row.relatedOrders.forEach((ord) => {
      const servicesText = ord.services
        .map((s) =>
          s.mixedDetails?.trim()
            ? `${s.category} - ${s.mixedDetails.trim()}`
            : s.category
        )
        .join(', ');
      const lineText = cleanPdf(
        `#${ord.orderCode} | ${ord.clientName} - ${servicesText} | ${formatSpaceNumber(ord.totalAmount)} UZS`
      );
      const wrapped = doc.splitTextToSize(lineText, contentWidth);
      const blockH = wrapped.length * 4.5 + 2;
      if (y + blockH > doc.internal.pageSize.getHeight() - 15) {
        doc.addPage();
        y = 20;
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(39, 39, 42);
      doc.text(wrapped, margin, y);
      y += blockH;
    });
  }

  doc.save(
    `xodim-hisobot-${cleanPdf(row.employee.code || row.employee.id)}.pdf`
  );
}
