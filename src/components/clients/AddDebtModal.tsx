import { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatUzs } from '../../services/clientsService';
import type { Client } from '../../types/clients';

interface AddDebtModalProps {
  client: Client;
  onClose: () => void;
  onConfirm: (clientId: string, amount: number) => void;
}

export function AddDebtModal({
  client,
  onClose,
  onConfirm,
}: AddDebtModalProps) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError(t.clients.debtModal.invalidAmount);
      return;
    }
    onConfirm(client.id, num);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-rose-500 px-6 py-4">
          <h3 className="text-base font-bold tracking-wide text-rose-600 uppercase">
            {t.clients.debtModal.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{t.clients.debtModal.clientLabel}:</span>
              <span className="font-bold text-slate-900">{client.fullName}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-slate-500">
                {t.clients.debtModal.currentDebtLabel}:
              </span>
              <span className="font-bold text-rose-600 tabular-nums">
                {formatUzs(client.debt)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.clients.debtModal.amountLabel} <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min={1}
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500000"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {t.clients.debtModal.noteLabel}
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.clients.debtModal.notePlaceholder}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {t.clients.debtModal.cancel}
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-rose-600 px-5 py-2 text-sm font-bold text-white shadow-xs hover:bg-rose-700"
            >
              {t.clients.debtModal.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
