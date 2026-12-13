import { useState } from 'react';
import { Globe, Phone, Send, Shield, UserCheck, X } from 'lucide-react';
import type { Employee, EmployeeRole, EmployeeStatus } from '../../types/employees';
import { formatCurrency } from '../../utils/formatters';

interface EmployeeFormModalProps {
  employee: Employee | null;
  onClose: () => void;
  onSave: (data: Omit<Employee, 'id' | 'ipAddress' | 'lastSeen'> & { id?: string }) => void;
}

const ROLE_OPTIONS: { value: EmployeeRole; label: string }[] = [
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'VISA_EXPERT', label: 'VISA_EXPERT' },
  { value: 'EDU_CONSULTANT', label: 'EDU_CONSULTANT' },
  { value: 'CASHIER', label: 'CASHIER' },
  { value: 'OPERATOR', label: 'OPERATOR' },
  { value: 'TEACHER', label: 'TEACHER' },
];

const STATUS_OPTIONS: { value: EmployeeStatus; label: string }[] = [
  { value: 'ONLINE', label: 'ONLINE' },
  { value: 'ACTIVE', label: 'ACTIVE' },
  { value: 'OFFLINE', label: 'OFFLINE' },
  { value: 'BLOCKED', label: 'BLOCKED' },
];

export function EmployeeFormModal({
  employee,
  onClose,
  onSave,
}: EmployeeFormModalProps) {
  const [fullName, setFullName] = useState(employee?.fullName ?? '');
  const [code, setCode] = useState(
    () => employee?.code ?? `DLT-${Math.floor(110 + Math.random() * 880)}`
  );
  const [role, setRole] = useState<EmployeeRole>(employee?.role ?? 'OPERATOR');
  const [department, setDepartment] = useState<Employee['department']>(
    employee?.department ?? 'Edu'
  );
  const [phone, setPhone] = useState(employee?.phone ?? '+998 90 ');
  const [telegram, setTelegram] = useState(employee?.telegram ?? '@');
  const [baseSalary, setBaseSalary] = useState(
    String(employee?.baseSalary ?? 6_000_000)
  );
  const [status, setStatus] = useState<EmployeeStatus>(
    employee?.status ?? 'ACTIVE'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !code.trim()) return;
    onSave({
      id: employee?.id,
      fullName: fullName.trim(),
      code: code.trim().toUpperCase(),
      role,
      department,
      phone: phone.trim(),
      telegram: telegram.trim(),
      baseSalary: Math.max(0, Number(baseSalary) || 0),
      bonusXp: employee?.bonusXp ?? 500,
      status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">
            {employee ? 'Xodim ma’lumotlarini tahrirlash' : 'Yangi xodim qo‘shish'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                F.I.O.
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Jasur Toshmatov"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                ID / Kod
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Roli
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as EmployeeRole)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Telefon
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Telegram
              </label>
              <input
                type="text"
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Asosiy maosh (so‘m)
              </label>
              <input
                type="number"
                min={0}
                step={100000}
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Yo‘nalish / Bo‘lim
              </label>
              <select
                value={department}
                onChange={(e) =>
                  setDepartment(e.target.value as Employee['department'])
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              >
                <option value="Edu">Edu</option>
                <option value="Visa">Visa</option>
                <option value="Boshqaruv">Boshqaruv</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Holati
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
            >
              {employee ? 'Saqlash' : 'Qo‘shish'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EmployeeInspectModalProps {
  employee: Employee;
  onClose: () => void;
}

export function EmployeeInspectModal({
  employee,
  onClose,
}: EmployeeInspectModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">
            Xodim profili va kuzatuv
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-700">
              {employee.fullName
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">{employee.fullName}</p>
              <p className="text-xs font-medium text-slate-500">
                {employee.code} · {employee.role}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500">
                <UserCheck className="h-4 w-4 text-emerald-600" />
                Holat:
              </span>
              <span className="font-semibold text-slate-800">
                {employee.status} ({employee.lastSeen})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500">
                <Globe className="h-4 w-4 text-emerald-600" />
                IP manzil:
              </span>
              <span className="font-mono text-xs font-semibold text-slate-700">
                {employee.ipAddress}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500">
                <Phone className="h-4 w-4 text-emerald-600" />
                Telefon:
              </span>
              <span className="font-medium text-slate-800">{employee.phone}</span>
            </div>
            {employee.telegram && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <Send className="h-4 w-4 text-emerald-600" />
                  Telegram:
                </span>
                <span className="font-medium text-emerald-700">
                  {employee.telegram}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-2">
              <span className="flex items-center gap-2 text-slate-500">
                <Shield className="h-4 w-4 text-emerald-600" />
                Asosiy maosh:
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {formatCurrency(employee.baseSalary)}
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Yopish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
