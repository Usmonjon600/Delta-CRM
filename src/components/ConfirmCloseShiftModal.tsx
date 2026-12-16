import { useEffect } from 'react';
import { AlertTriangle, Lock, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Language } from '../i18n/translations';

interface ConfirmCloseShiftModalProps {
  roleLabel: 'OPERATOR' | 'CASHIER';
  elapsedFormatted: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    operatorDesc: string;
    cashierDesc: string;
    durationLabel: string;
    cancelBtn: string;
    confirmBtn: string;
  }
> = {
  uz: {
    title: 'Smenani aniq yopmoqchimisiz?',
    operatorDesc:
      'Joriy ish smenasi yakunlanadi, taymer to‘xtatiladi va keyingi ish boshlanganda vaqt 00:00:00 dan boshlanadi.',
    cashierDesc:
      'Joriy kassa smenasi yakunlanadi, kunlik ko‘rsatkichlar arxivlanadi va keyingi smena 0 UZS dan boshlanadi.',
    durationLabel: 'Ishlagan vaqti',
    cancelBtn: 'BEKOR QILISH',
    confirmBtn: 'SMENANI YOPISH',
  },
  en: {
    title: 'Are you sure you want to close the shift?',
    operatorDesc:
      'The current shift will end, the timer will stop, and the next shift will start from 00:00:00.',
    cashierDesc:
      'The current cashier shift will close, daily totals will be archived, and the next shift will start at 0 UZS.',
    durationLabel: 'Shift duration',
    cancelBtn: 'CANCEL',
    confirmBtn: 'CLOSE SHIFT',
  },
  ru: {
    title: 'Вы уверены, что хотите закрыть смену?',
    operatorDesc:
      'Текущая смена будет завершена, таймер остановится, а следующая смена начнётся с 00:00:00.',
    cashierDesc:
      'Текущая кассовая смена будет закрыта, итоги за смену сохранятся в архив, а новая смена начнётся с 0 UZS.',
    durationLabel: 'Время работы',
    cancelBtn: 'ОТМЕНА',
    confirmBtn: 'ЗАКРЫТЬ СМЕНУ',
  },
};

export function ConfirmCloseShiftModal({
  roleLabel,
  elapsedFormatted,
  onCancel,
  onConfirm,
}: ConfirmCloseShiftModalProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div
      onClick={onCancel}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="h-1.5 w-full bg-rose-500" />

        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/80">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {c.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={c.cancelBtn}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-slate-600">
            {roleLabel === 'CASHIER' ? c.cashierDesc : c.operatorDesc}
          </p>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs">
            <span className="font-medium text-slate-500">
              {c.durationLabel}
            </span>
            <span className="font-mono font-bold text-slate-900">
              {elapsedFormatted}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold tracking-wide text-slate-600 uppercase transition-colors hover:bg-slate-50"
            >
              {c.cancelBtn}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-rose-700"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{c.confirmBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
