import { AlertTriangle, FileDown, Lock, ReceiptText, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import {
  formatSpaceNumber,
  type TreasurySummary,
} from '../../services/treasuryService';

interface ZReportModalProps {
  summary: TreasurySummary;
  shiftElapsedFormatted: string;
  onClose: () => void;
  onOpenDailyReport: () => void;
  onCloseShift: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    shiftDuration: string;
    totalIncome: string;
    netProfit: string;
    totalExpense: string;
    registerBalance: string;
    cashShort: string;
    cardShort: string;
    warning: string;
    downloadPdf: string;
    cancel: string;
    closeShift: string;
  }
> = {
  uz: {
    title: 'Z-HISOBOT (FINAL)',
    subtitle: 'Smenani yakunlash va kassani topshirish varaqasi',
    shiftDuration: 'Smena davomiyligi',
    totalIncome: 'Umumiy Kirim:',
    netProfit: 'Sof Foyda:',
    totalExpense: 'Jami Chiqim:',
    registerBalance: "KASSA QOLDIG'I:",
    cashShort: 'Naqd',
    cardShort: 'Karta',
    warning: 'KASSA PULINI SANAB TOPSHIRING VA CHIQUVCHI SIGNALNI KUTING.',
    downloadPdf: 'KUNLIK PDF HISOBOTNI YUKLASH',
    cancel: 'BEKOR QILISH',
    closeShift: 'SMENANI YOPISH',
  },
  en: {
    title: 'Z-REPORT (FINAL)',
    subtitle: 'End-of-shift summary and cash register handover sheet',
    shiftDuration: 'Shift duration',
    totalIncome: 'Total Income:',
    netProfit: 'Net Profit:',
    totalExpense: 'Total Expense:',
    registerBalance: 'REGISTER BALANCE:',
    cashShort: 'Cash',
    cardShort: 'Card',
    warning: 'COUNT THE REGISTER CASH FOR HANDOVER AND WAIT FOR CONFIRMATION.',
    downloadPdf: 'DOWNLOAD DAILY PDF REPORT',
    cancel: 'CANCEL',
    closeShift: 'CLOSE SHIFT',
  },
  ru: {
    title: 'Z-ОТЧЁТ (ФИНАЛ)',
    subtitle: 'Лист закрытия смены и сдачи кассы',
    shiftDuration: 'Длительность смены',
    totalIncome: 'Общий приход:',
    netProfit: 'Чистая прибыль:',
    totalExpense: 'Общий расход:',
    registerBalance: 'ОСТАТОК КАССЫ:',
    cashShort: 'Нал',
    cardShort: 'Карта',
    warning: 'ПЕРЕСЧИТАЙТЕ НАЛИЧНЫЕ В КАССЕ ДЛЯ СДАЧИ И ДОЖДИТЕСЬ ПОДТВЕРЖДЕНИЯ.',
    downloadPdf: 'СКАЧАТЬ ДНЕВНОЙ PDF ОТЧЁТ',
    cancel: 'ОТМЕНА',
    closeShift: 'ЗАКРЫТЬ СМЕНУ',
  },
};

export function ZReportModal({
  summary,
  shiftElapsedFormatted,
  onClose,
  onOpenDailyReport,
  onCloseShift,
}: ZReportModalProps) {
  const { language } = useLanguage();
  const c = COPY[language];
  const totalRegisterBalance = summary.cashBalance + summary.cardBalance;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-emerald-600" />

        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
              <ReceiptText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight text-slate-900">
                {c.title}
              </h3>
              <p className="text-xs text-slate-500">{c.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={c.cancel}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-2 text-xs">
            <span className="font-medium text-slate-500">
              {c.shiftDuration}
            </span>
            <span className="font-mono font-bold text-slate-800">
              {shiftElapsedFormatted}
            </span>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                {c.totalIncome}
              </span>
              <span className="font-bold text-emerald-600">
                +{formatSpaceNumber(summary.dailyIncome)} UZS
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">{c.netProfit}</span>
              <span className="font-bold text-slate-900">
                {formatSpaceNumber(summary.netProfit)} UZS
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                {c.totalExpense}
              </span>
              <span className="font-bold text-rose-600">
                -{formatSpaceNumber(summary.dailyExpense)} UZS
              </span>
            </div>

            <div className="border-t border-slate-200 pt-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase">
                  {c.registerBalance}
                </span>
                <span className="text-lg font-extrabold text-emerald-700">
                  {formatSpaceNumber(totalRegisterBalance)} UZS
                </span>
              </div>
              <div className="mt-1 flex items-center justify-end gap-3 text-[11px] text-slate-500">
                <span>
                  {c.cashShort}: {formatSpaceNumber(summary.cashBalance)} UZS
                </span>
                <span>·</span>
                <span>
                  {c.cardShort}: {formatSpaceNumber(summary.cardBalance)} UZS
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-[11px] leading-relaxed font-bold tracking-wide uppercase">
              {c.warning}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDailyReport}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold tracking-wide text-emerald-700 uppercase transition-colors hover:bg-emerald-100"
          >
            <FileDown className="h-4 w-4" />
            <span>{c.downloadPdf}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold tracking-wide text-slate-600 uppercase transition-colors hover:bg-slate-50"
            >
              {c.cancel}
            </button>
            <button
              type="button"
              onClick={onCloseShift}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-sm transition-colors hover:bg-rose-700"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{c.closeShift}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
