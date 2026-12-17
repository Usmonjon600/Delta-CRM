import { jsPDF } from 'jspdf';
import type { Language } from '../i18n/translations';
import type { OperatorOrder } from './operatorService';
import {
  formatSpaceNumber,
  getEntryTimestampMs,
  getOrderTimestampMs,
  getShiftCutoffMs,
  isApprovedTreasuryEntry,
  isInCurrentShift,
  type TreasuryEntry,
  type TreasurySummary,
} from './treasuryService';

interface PdfRow {
  kind: 'income' | 'expense' | 'transfer';
  kindLabel: string;
  description: string;
  methodLabel: string;
  amountText: string;
}

const PDF_COPY: Record<
  Language,
  {
    title: string;
    dateLabel: string;
    totalIncome: string;
    totalExpense: string;
    cashBalance: string;
    cardBalance: string;
    transactionsTitle: string;
    colType: string;
    colDesc: string;
    colMethod: string;
    colAmount: string;
    incomeBadge: string;
    expenseBadge: string;
    transferBadge: string;
    cashMethod: string;
    cardMethod: string;
    emptyRows: string;
  }
> = {
  uz: {
    title: 'KUNLIK HISOBOT',
    dateLabel: 'Sana',
    totalIncome: 'Jami Kirim',
    totalExpense: 'Jami Chiqim',
    cashBalance: "Naqd Pul Qoldig'i",
    cardBalance: "Karta/Click Qoldig'i",
    transactionsTitle: 'KIRIM/XARAJATLAR (TRANZAKSIYALAR)',
    colType: 'Turi',
    colDesc: 'Tavsif',
    colMethod: 'Uslub',
    colAmount: 'Summa',
    incomeBadge: 'KIRIM',
    expenseBadge: 'CHIQIM',
    transferBadge: "O'TKAZMA",
    cashMethod: 'Naqd',
    cardMethod: 'Karta',
    emptyRows: "Bugungi kun uchun tasdiqlangan kassa tranzaksiyalari yo'q.",
  },
  en: {
    title: 'DAILY REPORT',
    dateLabel: 'Date',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    cashBalance: 'Cash Balance',
    cardBalance: 'Card/Click Balance',
    transactionsTitle: 'INCOME / EXPENSES (TRANSACTIONS)',
    colType: 'Type',
    colDesc: 'Description',
    colMethod: 'Method',
    colAmount: 'Amount',
    incomeBadge: 'INCOME',
    expenseBadge: 'EXPENSE',
    transferBadge: 'TRANSFER',
    cashMethod: 'Cash',
    cardMethod: 'Card',
    emptyRows: 'No approved cash register transactions for today.',
  },
  ru: {
    title: 'KUNLIK HISOBOT',
    dateLabel: 'Sana',
    totalIncome: 'Jami Kirim',
    totalExpense: 'Jami Chiqim',
    cashBalance: "Naqd Pul Qoldig'i",
    cardBalance: "Karta/Click Qoldig'i",
    transactionsTitle: 'KIRIM/XARAJATLAR (TRANZAKSIYALAR)',
    colType: 'Turi',
    colDesc: 'Tavsif',
    colMethod: 'Uslub',
    colAmount: 'Summa',
    incomeBadge: 'KIRIM',
    expenseBadge: 'CHIQIM',
    transferBadge: "O'TKAZMA",
    cashMethod: 'Naqd',
    cardMethod: 'Karta',
    emptyRows: "Bugungi kun uchun tasdiqlangan kassa tranzaksiyalari yo'q.",
  },
};

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019\u02BB\u02BC`]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192/g, '->');
}

function formatSummaryMoney(value: number): string {
  const num = Number(value) || 0;
  return `${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} UZS`;
}

export function downloadDailyReportPdf(params: {
  summary: TreasurySummary;
  orders: OperatorOrder[];
  treasuryEntries: TreasuryEntry[];
  language: Language;
}): void {
  const { summary, orders, treasuryEntries, language } = params;
  const c = PDF_COPY[language];
  const todayKey = new Date().toISOString().slice(0, 10);
  const cutoffMs = getShiftCutoffMs();

  const orderRows: PdfRow[] = orders
    .filter(
      (o) =>
        o.approvalStatus === 'APPROVED' &&
        o.paymentMethod !== 'Qarzga' &&
        isInCurrentShift(
          o.createdDate,
          getOrderTimestampMs(o),
          todayKey,
          cutoffMs
        )
    )
    .map((o) => {
      const servicesSummary = o.services
        .map((s) =>
          s.mixedDetails ? `${s.category} (${s.mixedDetails})` : s.category
        )
        .filter(Boolean)
        .join(', ');
      return {
        kind: 'income',
        kindLabel: c.incomeBadge,
        description: sanitizePdfText(
          `${o.orderCode} - ${o.clientName}${
            servicesSummary ? ` (${servicesSummary})` : ''
          }`
        ),
        methodLabel: o.paymentMethod === 'Naqd' ? c.cashMethod : c.cardMethod,
        amountText: `${formatSpaceNumber(Number(o.totalAmount) || 0)} UZS`,
      };
    });

  const entryRows: PdfRow[] = treasuryEntries
    .filter(
      (e) =>
        isApprovedTreasuryEntry(e) &&
        isInCurrentShift(e.date, getEntryTimestampMs(e), todayKey, cutoffMs)
    )
    .map((e) => {
      const kindLabel =
        e.type === 'income'
          ? c.incomeBadge
          : e.type === 'transfer'
            ? c.transferBadge
            : c.expenseBadge;
      const amt = Number(e.amount) || 0;
      return {
        kind: e.type,
        kindLabel,
        description: sanitizePdfText(
          e.description && e.description !== e.operationType
            ? `${e.operationType} - ${e.description}`
            : e.operationType
        ),
        methodLabel:
          e.type === 'transfer'
            ? `${c.cashMethod} -> ${c.cardMethod}`
            : e.method === 'cash'
              ? c.cashMethod
              : c.cardMethod,
        amountText: `${e.type === 'expense' ? '-' : ''}${formatSpaceNumber(amt)} UZS`,
      };
    });

  const rows: PdfRow[] = [...entryRows, ...orderRows];

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Centered Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(24, 24, 27);
  doc.text(c.title, pageWidth / 2, y, { align: 'center' });

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(82, 82, 91);
  doc.text(`${c.dateLabel}: ${todayKey} | DELTA Xizmatlar`, pageWidth / 2, y, {
    align: 'center',
  });

  y += 6;
  doc.setDrawColor(24, 24, 27);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);

  // Summary Box
  y += 8;
  const boxHeight = 34;
  doc.setFillColor(244, 244, 245);
  doc.setDrawColor(212, 212, 216);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, contentWidth, boxHeight, 'FD');

  const drawSummaryLine = (label: string, val: string, lineY: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(24, 24, 27);
    doc.text(`${label}:`, margin + 4, lineY);
    const labelWidth = doc.getTextWidth(`${label}: `);
    doc.setFont('helvetica', 'normal');
    doc.text(val, margin + 4 + labelWidth, lineY);
  };

  drawSummaryLine(c.totalIncome, formatSummaryMoney(summary.dailyIncome), y + 7);
  drawSummaryLine(
    c.totalExpense,
    formatSummaryMoney(summary.dailyExpense),
    y + 13
  );

  doc.setDrawColor(161, 161, 170);
  doc.setLineWidth(0.3);
  doc.line(margin + 4, y + 17, pageWidth - margin - 4, y + 17);

  drawSummaryLine(c.cashBalance, formatSummaryMoney(summary.cashBalance), y + 23);
  drawSummaryLine(c.cardBalance, formatSummaryMoney(summary.cardBalance), y + 29);

  // Transactions Table Header (NO "O'QUV TO'LOVLARI" section)
  y += boxHeight + 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text(c.transactionsTitle, margin, y);

  y += 4;
  const colWidths = [28, contentWidth - 28 - 28 - 34, 28, 34];
  const rowHeight = 8;

  const drawTableHeader = (startY: number) => {
    doc.setFillColor(244, 244, 245);
    doc.setDrawColor(212, 212, 216);
    doc.setLineWidth(0.3);
    doc.rect(margin, startY, contentWidth, rowHeight, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(24, 24, 27);

    let x = margin;
    const headers = [c.colType, c.colDesc, c.colMethod, c.colAmount];
    headers.forEach((h, idx) => {
      if (idx > 0) doc.line(x, startY, x, startY + rowHeight);
      doc.text(h, x + 2.5, startY + 5.5);
      x += colWidths[idx];
    });
  };

  drawTableHeader(y);
  y += rowHeight;

  if (rows.length === 0) {
    doc.setDrawColor(212, 212, 216);
    doc.rect(margin, y, contentWidth, 10, 'D');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(113, 113, 122);
    doc.text(c.emptyRows, pageWidth / 2, y + 6.5, { align: 'center' });
  } else {
    rows.forEach((row) => {
      const descLines = doc.splitTextToSize(row.description, colWidths[1] - 5);
      const cellHeight = Math.max(rowHeight, descLines.length * 4.5 + 4);

      if (y + cellHeight > doc.internal.pageSize.getHeight() - 15) {
        doc.addPage();
        y = 20;
        drawTableHeader(y);
        y += rowHeight;
      }

      doc.setDrawColor(212, 212, 216);
      doc.setLineWidth(0.3);
      doc.rect(margin, y, contentWidth, cellHeight, 'D');

      let x = margin;
      doc.line(x + colWidths[0], y, x + colWidths[0], y + cellHeight);
      doc.line(
        x + colWidths[0] + colWidths[1],
        y,
        x + colWidths[0] + colWidths[1],
        y + cellHeight
      );
      doc.line(
        x + colWidths[0] + colWidths[1] + colWidths[2],
        y,
        x + colWidths[0] + colWidths[1] + colWidths[2],
        y + cellHeight
      );

      // Type column
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      if (row.kind === 'income') doc.setTextColor(21, 128, 61);
      else if (row.kind === 'transfer') doc.setTextColor(3, 105, 161);
      else doc.setTextColor(185, 28, 28);
      doc.text(row.kindLabel, x + 2.5, y + 5.5);

      // Description column
      x += colWidths[0];
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(24, 24, 27);
      doc.text(descLines, x + 2.5, y + 5.2);

      // Method column
      x += colWidths[1];
      doc.text(row.methodLabel, x + 2.5, y + 5.5);

      // Amount column
      x += colWidths[2];
      doc.text(row.amountText, x + 2.5, y + 5.5);

      y += cellHeight;
    });
  }

  doc.save(`kunlik-hisobot-${todayKey}.pdf`);
}
