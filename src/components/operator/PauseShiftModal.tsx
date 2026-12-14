import { useState } from 'react';
import { Clock, Pause, X } from 'lucide-react';

interface PauseShiftModalProps {
  onClose: () => void;
  onConfirm: (reason: string, durationMinutes: number) => void;
}

const REASON_PRESETS = [
  'Tushlikka chiqish',
  'Qisqa tanaffus',
  'Shaxsiy zarurat',
];

const DURATION_PRESETS = [15, 30, 60];

export function PauseShiftModal({ onClose, onConfirm }: PauseShiftModalProps) {
  const [reason, setReason] = useState(REASON_PRESETS[0]);
  const [minutes, setMinutes] = useState('15');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedReason = reason.trim();
    const numericMinutes = Number(minutes);

    if (!trimmedReason) {
      setError('To‘xtatish sababini kiriting.');
      return;
    }

    if (!Number.isFinite(numericMinutes) || numericMinutes <= 0) {
      setError('Vaqt davomiyligini (daqiqada) to‘g‘ri kiriting.');
      return;
    }

    onConfirm(trimmedReason, numericMinutes);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-amber-500" />

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Pause className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ish vaqtini to‘xtatish
              </h3>
              <p className="text-[11px] text-slate-500">
                Sabab va tanaffus davomiyligini kiriting
              </p>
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
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              To‘xtatish sababi <span className="text-rose-500">*</span>
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {REASON_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    reason === preset
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Masalan: Tushlikka chiqish"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Vaqt / Davomiyligi (daqiqa) <span className="text-rose-500">*</span>
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {DURATION_PRESETS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setMinutes(String(d))}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-[11px] font-semibold transition-colors ${
                    Number(minutes) === d
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {d} daqiqa
                </button>
              ))}
            </div>
            <div className="relative">
              <Clock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                required
                min={1}
                max={240}
                step={1}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pr-16 pl-10 text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
                daqiqa
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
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
              Tasdiqlash / To‘xtatish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
