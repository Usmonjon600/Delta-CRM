import { useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Globe,
  Shield,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  Employee,
  EmployeeRole,
  EmployeeStatus,
  SalaryType,
} from '../../types/employees';
import { formatCurrency } from '../../utils/formatters';

export type EmployeeFormPayload = {
  id?: string;
  fullName: string;
  login: string;
  password: string;
  role: EmployeeRole;
  department: Employee['department'];
  salaryType: SalaryType;
  salaryValue: number;
  baseSalary: number;
  pinCode: string;
  workStart: string;
  workEnd: string;
  avatarUrl?: string;
  status: EmployeeStatus;
};

interface EmployeeFormModalProps {
  employee: Employee | null;
  existingEmployees?: Employee[];
  existingLogins: string[];
  nextCode: string;
  onClose: () => void;
  onSave: (data: EmployeeFormPayload) => void;
  onDelete?: (id: string) => void;
}

const ROLE_OPTIONS: { value: EmployeeRole; label: string; department: Employee['department'] }[] = [
  { value: 'ADMIN', label: 'Admin', department: 'Boshqaruv' },
  { value: 'OPERATOR', label: 'Operator', department: 'Edu' },
  { value: 'CASHIER', label: 'Kassir (Cashier)', department: 'Boshqaruv' },
];

function readFileAsDataUrl(
  file: File,
  callback: (dataUrl: string) => void
) {
  const reader = new FileReader();
  reader.onload = () => {
    const rawResult = reader.result;
    if (typeof rawResult !== 'string') return;

    const img = new Image();
    img.onload = () => {
      const maxDim = 400;
      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;

      // Keep small sharp images untouched
      if (!srcW || !srcH || (srcW <= maxDim && srcH <= maxDim)) {
        callback(rawResult);
        return;
      }

      // Step-down halving for crisp, non-blurry downsampling
      let curW = srcW;
      let curH = srcH;
      let curCanvas = document.createElement('canvas');
      curCanvas.width = curW;
      curCanvas.height = curH;
      const curCtx = curCanvas.getContext('2d');
      if (!curCtx) {
        callback(rawResult);
        return;
      }
      curCtx.imageSmoothingEnabled = true;
      curCtx.imageSmoothingQuality = 'high';
      curCtx.drawImage(img, 0, 0, curW, curH);

      const scale = Math.min(maxDim / srcW, maxDim / srcH);
      const targetW = Math.max(1, Math.round(srcW * scale));
      const targetH = Math.max(1, Math.round(srcH * scale));

      while (curW * 0.5 > targetW && curH * 0.5 > targetH) {
        const nextW = Math.max(targetW, Math.round(curW * 0.5));
        const nextH = Math.max(targetH, Math.round(curH * 0.5));
        const stepCanvas = document.createElement('canvas');
        stepCanvas.width = nextW;
        stepCanvas.height = nextH;
        const stepCtx = stepCanvas.getContext('2d');
        if (!stepCtx) break;
        stepCtx.imageSmoothingEnabled = true;
        stepCtx.imageSmoothingQuality = 'high';
        stepCtx.drawImage(curCanvas, 0, 0, curW, curH, 0, 0, nextW, nextH);
        curCanvas = stepCanvas;
        curW = nextW;
        curH = nextH;
      }

      const outCanvas = document.createElement('canvas');
      outCanvas.width = targetW;
      outCanvas.height = targetH;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) {
        callback(rawResult);
        return;
      }
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(curCanvas, 0, 0, curW, curH, 0, 0, targetW, targetH);

      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      callback(outCanvas.toDataURL(mime, 0.9));
    };
    img.onerror = () => callback(rawResult);
    img.src = rawResult;
  };
  reader.readAsDataURL(file);
}

export function EmployeeFormModal({
  employee,
  existingEmployees = [],
  existingLogins,
  nextCode,
  onClose,
  onSave,
  onDelete,
}: EmployeeFormModalProps) {
  const isEditing = Boolean(employee);

  const [fullName, setFullName] = useState(employee?.fullName ?? '');
  const [login, setLogin] = useState(employee?.login ?? '');
  const [password, setPassword] = useState(employee?.password ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<EmployeeRole>(employee?.role ?? 'OPERATOR');
  const [salaryType, setSalaryType] = useState<SalaryType>(
    employee?.salaryType ?? 'fixed'
  );
  const [salaryValue, setSalaryValue] = useState(() =>
    employee ? String(employee.salaryValue) : '6000000'
  );
  const [pinCode, setPinCode] = useState(employee?.pinCode ?? '');
  const [workStart, setWorkStart] = useState(employee?.workStart ?? '09:00');
  const [workEnd, setWorkEnd] = useState(employee?.workEnd ?? '18:00');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    employee?.avatarUrl
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const otherEmployees = existingEmployees.filter((e) => e.id !== employee?.id);

  const trimmedLoginLive = login.trim();
  const normalizedLoginLive = trimmedLoginLive.toLowerCase();
  const isDuplicateLoginLive =
    trimmedLoginLive.length > 0 &&
    (otherEmployees.length > 0
      ? otherEmployees.some(
          (e) => e.login.trim().toLowerCase() === normalizedLoginLive
        )
      : existingLogins.some(
          (existing) =>
            existing.trim().toLowerCase() === normalizedLoginLive &&
            existing.trim().toLowerCase() !== employee?.login.trim().toLowerCase()
        ));
  const isMissingDeltaDomainLive =
    trimmedLoginLive.length > 0 &&
    (!normalizedLoginLive.endsWith('@delta.uz') ||
      normalizedLoginLive.slice(0, -'@delta.uz'.length).trim().length === 0);

  const loginError = isDuplicateLoginLive
    ? 'Bu login allaqachon mavjud!'
    : isMissingDeltaDomainLive
      ? "@delta.uz qo'yish shart!"
      : null;

  const trimmedPinLive = pinCode.trim();
  const isDuplicatePinLive =
    trimmedPinLive.length > 0 &&
    otherEmployees.some((e) => (e.pinCode ?? '').trim() === trimmedPinLive);

  const pinError = isDuplicatePinLive ? 'Bu PIN-kod allaqachon mavjud!' : null;

  const handleSalaryTypeChange = (nextType: SalaryType) => {
    setSalaryType(nextType);
    if (nextType === 'percent' && Number(salaryValue) > 100) {
      setSalaryValue('15');
    } else if (nextType === 'fixed' && Number(salaryValue) <= 100) {
      setSalaryValue('6000000');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedLogin = login.trim();
    const trimmedPassword = password.trim();
    const isAdminRole = role === 'ADMIN';
    const effectiveSalaryType: SalaryType =
      role === 'OPERATOR' ? salaryType : 'fixed';
    const numericSalary = isAdminRole ? 0 : Number(salaryValue);

    if (!trimmedName) {
      setError("To'liq Ism (Legal Name) kiritilishi shart.");
      return;
    }

    if (!trimmedLogin) {
      setError('Login (Email yoki Username) kiritilishi shart.');
      return;
    }

    if (isDuplicateLoginLive) {
      setError('Bu login allaqachon mavjud!');
      return;
    }

    if (isMissingDeltaDomainLive) {
      setError("@delta.uz qo'yish shart!");
      return;
    }

    if (!trimmedPassword || trimmedPassword.length < 4) {
      setError("Tizim paroli kamida 4 ta belgidan iborat bo'lishi kerak.");
      return;
    }

    if (!isAdminRole && (!Number.isFinite(numericSalary) || numericSalary <= 0)) {
      setError(
        effectiveSalaryType === 'fixed'
          ? "Boshlang'ich maosh miqdorini to'g'ri kiriting."
          : 'Foiz qiymatini (1–100%) kiriting.'
      );
      return;
    }

    if (!isAdminRole && effectiveSalaryType === 'percent' && numericSalary > 100) {
      setError('Foiz qiymati 100% dan oshmasligi kerak.');
      return;
    }

    const trimmedPin = pinCode.trim();
    if (trimmedPin && !/^\d{4}$/.test(trimmedPin)) {
      setError("Maxsus PIN-KOD aniq 4 ta raqamdan iborat bo'lishi kerak.");
      return;
    }

    const effectivePin = trimmedPin || '7777';
    if (otherEmployees.some((e) => (e.pinCode ?? '').trim() === effectivePin)) {
      setError('Bu PIN-kod allaqachon mavjud!');
      return;
    }

    const selectedRoleMeta = ROLE_OPTIONS.find((r) => r.value === role);
    const department = selectedRoleMeta?.department ?? 'Edu';

    onSave({
      id: employee?.id,
      fullName: trimmedName,
      login: trimmedLogin,
      password: trimmedPassword,
      role,
      department,
      salaryType: isAdminRole ? 'fixed' : effectiveSalaryType,
      salaryValue: isAdminRole ? 0 : numericSalary,
      baseSalary: isAdminRole
        ? 0
        : effectiveSalaryType === 'fixed'
          ? numericSalary
          : 0,
      pinCode: trimmedPin || '7777',
      workStart: workStart || '09:00',
      workEnd: workEnd || '18:00',
      avatarUrl,
      status: employee?.status ?? 'ACTIVE',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b-2 border-emerald-500 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold tracking-wide text-emerald-700 uppercase">
              {isEditing ? 'XODIMNI TAHRIRLASH' : "YANGI XODIM QO'SHISH"}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Unikal ID:{' '}
              <span className="font-mono font-semibold text-slate-700">
                {employee?.code ?? nextCode}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Modalni yopish"
            className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* 2-Column Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 1. To'liq Ism */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                To'liq Ism (Legal Name) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Jasurbek Alimov"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            {/* 2. Login */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Login (Email yoki Username) <span className="text-rose-500">*</span>
              </label>
              {loginError && (
                <p className="mb-1 text-xs font-semibold text-red-500">
                  {loginError}
                </p>
              )}
              <input
                type="text"
                required
                value={login}
                onChange={(e) => {
                  setLogin(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masalan: jasur@delta.uz"
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 ${
                  loginError
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/15'
                }`}
              />
            </div>

            {/* 3. Tizim Paroli */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tizim Paroli <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kamida 4 ta belgi"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* 4. Xizmat Roli */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Xizmat Roli <span className="text-rose-500">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as EmployeeRole;
                  setRole(nextRole);
                  if (nextRole !== 'OPERATOR') {
                    handleSalaryTypeChange('fixed');
                  }
                }}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Ish haqi turi & qiymati (Admin uchun ko'rsatilmaydi; Kassirda faqat Oylik) */}
            {role !== 'ADMIN' && (
              <div className="sm:col-span-2">
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
                  <div
                    className={`grid grid-cols-1 gap-3 sm:items-end ${
                      role === 'OPERATOR' ? 'sm:grid-cols-2' : ''
                    }`}
                  >
                    {role === 'OPERATOR' && (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                          Ish haqi turi (Foiz yoki Oylik)
                        </label>
                        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
                          <button
                            type="button"
                            onClick={() => handleSalaryTypeChange('fixed')}
                            className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                              salaryType === 'fixed'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            Oylik (Fixed Maosh)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSalaryTypeChange('percent')}
                            className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                              salaryType === 'percent'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            Foiz (%)
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        {role === 'OPERATOR' && salaryType === 'percent'
                          ? 'Foyda / Sotuvdan Foiz (%)'
                          : "Boshlang'ich Maosh (UZS)"}{' '}
                        <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          required
                          min={0}
                          max={
                            role === 'OPERATOR' && salaryType === 'percent'
                              ? 100
                              : undefined
                          }
                          step="any"
                          value={salaryValue}
                          onChange={(e) => setSalaryValue(e.target.value)}
                          placeholder={
                            role === 'OPERATOR' && salaryType === 'percent'
                              ? '15'
                              : '6000000'
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-14 pl-3.5 text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          {role === 'OPERATOR' && salaryType === 'percent'
                            ? '%'
                            : "so'm"}
                        </span>
                      </div>

                      {!(role === 'OPERATOR' && salaryType === 'percent') && (
                        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2 ring-1 ring-emerald-200/70">
                          <span className="text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                            JAMI MAOSH:
                          </span>
                          <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                            {formatCurrency(Math.max(0, Number(salaryValue) || 0))}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. Maxsus PIN-KOD */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Maxsus PIN-KOD
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pinCode}
                onChange={(e) => {
                  setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                  if (error) setError(null);
                }}
                placeholder="masalan: 7777"
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm tracking-widest text-slate-900 outline-none placeholder:tracking-normal placeholder:text-slate-400 focus:ring-2 ${
                  pinError
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/15'
                }`}
              />
              {pinError && (
                <p className="mt-1 text-xs font-semibold text-red-500">
                  {pinError}
                </p>
              )}
            </div>

            {/* 7 & 8. Ish Boshlash & Ish Yakunlash */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ish Boshlash (Start)
                </label>
                <input
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Ish Yakunlash (End)
                </label>
                <input
                  type="time"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>
            </div>

            {/* 9. Avatar Rasm */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Avatar Rasm
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar preview"
                    className="h-11 w-11 shrink-0 rounded-full object-cover object-center ring-2 ring-emerald-500/30"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Camera className="h-5 w-5" />
                  </div>
                )}

                <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <label className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50">
                    Rasm tanlash
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readFileAsDataUrl(file, setAvatarUrl);
                        }
                      }}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={() => setAvatarUrl(undefined)}
                      className="cursor-pointer rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      title="O'chirish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Submit & Delete Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3 text-sm font-bold tracking-wide text-white uppercase shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99]"
            >
              {isEditing ? "O'ZGARISHLARNI SAQLASH" : "BAZAGA QO'SHISH"}
            </button>

            {isEditing && employee && onDelete && !confirmingDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setConfirmingDelete(true);
                }}
                className="w-full cursor-pointer rounded-xl border border-rose-400 bg-rose-50/70 py-3 text-sm font-bold tracking-wide text-rose-600 uppercase transition-all hover:bg-rose-100 active:scale-[0.99]"
              >
                XODIMNI TIZIMDAN O'CHIRISH
              </button>
            )}

            {isEditing && employee && onDelete && confirmingDelete && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-4">
                <p className="text-center text-xs font-semibold text-rose-800">
                  Haqiqatan ham <span className="font-bold">{employee.fullName}</span> ({employee.code}) xodimini tizimdan butunlay o‘chirmoqchimisiz?
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onDelete(employee.id);
                    }}
                    className="cursor-pointer rounded-xl bg-rose-600 py-2 text-xs font-bold text-white uppercase shadow-xs hover:bg-rose-700"
                  >
                    Ha, o‘chirish
                  </button>
                </div>
              </div>
            )}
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
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center gap-3.5">
            {employee.avatarUrl ? (
              <img
                src={employee.avatarUrl}
                alt={employee.fullName}
                className="h-12 w-12 rounded-full object-cover ring-2 ring-emerald-200"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-700">
                {employee.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')}
              </div>
            )}
            <div>
              <p className="text-base font-bold text-slate-900">
                {employee.fullName}
              </p>
              <p className="text-xs font-medium text-slate-500">
                {employee.code} · {employee.role} · Login: {employee.login}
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
              <span className="text-slate-500">Ish vaqti:</span>
              <span className="font-medium text-slate-800">
                {employee.workStart} – {employee.workEnd}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">PIN-KOD:</span>
              <span className="font-mono font-semibold text-slate-800">
                {employee.pinCode}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-2">
              <span className="flex items-center gap-2 text-slate-500">
                <Shield className="h-4 w-4 text-emerald-600" />
                Ish haqi:
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {employee.salaryType === 'fixed'
                  ? formatCurrency(employee.salaryValue)
                  : `${employee.salaryValue}% (Foydadan)`}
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
