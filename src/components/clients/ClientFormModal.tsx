import { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Client, ClientPayload } from '../../types/clients';

interface ClientFormModalProps {
  client: Client | null;
  onClose: () => void;
  onSave: (payload: ClientPayload, id?: string) => void;
}

export function ClientFormModal({
  client,
  onClose,
  onSave,
}: ClientFormModalProps) {
  const { t } = useLanguage();
  const isEditing = Boolean(client);

  const [fullName, setFullName] = useState(client?.fullName ?? '');
  const [phone, setPhone] = useState(client?.phone ?? '+998 ');
  const [address, setAddress] = useState(client?.address ?? '');
  const [balance, setBalance] = useState(String(client?.balance ?? 0));
  const [debt, setDebt] = useState(String(client?.debt ?? 0));
  const [contractsCount, setContractsCount] = useState(
    String(client?.contractsCount ?? 1)
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError(t.clients.form.validationError);
      return;
    }

    onSave(
      {
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        balance: Math.max(0, Number(balance) || 0),
        debt: Math.max(0, Number(debt) || 0),
        contractsCount: Math.max(0, Number(contractsCount) || 0),
      },
      client?.id
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-emerald-500 px-6 py-4">
          <h3 className="text-base font-bold tracking-wide text-emerald-700 uppercase">
            {isEditing ? t.clients.form.editTitle : t.clients.form.addTitle}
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
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.fullNameLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.clients.form.fullNamePlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.phoneLabel} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.clients.form.phonePlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.contractsLabel}
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={contractsCount}
                onChange={(e) => setContractsCount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.addressLabel}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.clients.form.addressPlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.balanceLabel}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.clients.form.debtLabel}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={debt}
                onChange={(e) => setDebt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {t.clients.form.cancel}
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              {isEditing ? t.clients.form.save : t.clients.form.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
