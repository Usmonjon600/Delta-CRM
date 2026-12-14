import { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { getEmployeeById } from '../../services/employeesService';

interface ShiftPinModalProps {
  operatorId: string;
  operatorName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ShiftPinModal({
  operatorId,
  operatorName,
  onClose,
  onSuccess,
}: ShiftPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const verifyPin = (candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed) {
      setError('PIN-kodni kiriting.');
      return;
    }

    const employee = getEmployeeById(operatorId);
    if (!employee || employee.status === 'BLOCKED') {
      setError('Xodim faol emas yoki bloklangan.');
      return;
    }

    if (employee.pinCode !== trimmed) {
      setError('Noto‘g‘ri PIN-kod');
      setPin('');
      return;
    }

    onSuccess();
  };

  const handlePinChange = (rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '').slice(0, 4);
    setPin(cleaned);
    if (error) setError(null);

    if (cleaned.length === 4) {
      verifyPin(cleaned);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyPin(pin);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-emerald-600" />

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <KeyRound className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                PIN-kod ni kiriting
              </h3>
              <p className="text-[11px] text-slate-500">{operatorName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-center text-xs font-semibold text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-center text-xs font-semibold text-slate-600">
              4 xonali maxsus PIN-kod
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pin}
              onChange={(e) => handlePinChange(e.target.value)}
              placeholder="••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 text-center font-mono text-2xl tracking-[0.5em] text-slate-900 outline-none placeholder:tracking-[0.35em] placeholder:text-slate-300 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              <ShieldCheck className="h-4 w-4" />
              Tasdiqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
