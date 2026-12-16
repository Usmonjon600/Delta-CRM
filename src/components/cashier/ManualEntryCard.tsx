import { useEffect, useState } from 'react';
import { PlusCircle, Send, UserCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import {
  EMPLOYEES_STORAGE_KEY,
  getEmployeesList,
} from '../../services/employeesService';
import {
  formatSpaceNumber,
  MANUAL_OPERATION_TYPES,
  type ManualOperationType,
} from '../../services/treasuryService';
import type { Employee } from '../../types/employees';

interface ManualEntryCardProps {
  onSubmitEntry: (payload: {
    operationType: ManualOperationType;
    method: 'cash' | 'card';
    amount: number;
    description: string;
    selectedEmployeeId?: string;
    selectedEmployeeName?: string;
  }) => void;
}

const EMPLOYEE_OPERATIONS = new Set<ManualOperationType>([
  'Oylik Berish (Salary)',
  'Avans (Commission)',
  'Qarz Berish (Loan)',
]);

const HIDE_PAYMENT_METHOD_OPERATIONS = new Set<ManualOperationType>([
  'KIRIM (Karta hisobiga)',
  "Naqd kassadan Kartaga o'tkazish",
]);

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    operationLabel: string;
    employeeLabel: string;
    employeePlaceholder: string;
    paymentMethodLabel: string;
    paymentPlaceholder: string;
    cash: string;
    card: string;
    amountLabel: string;
    descLabel: string;
    descPlaceholder: string;
    submitBtn: string;
    errMethod: string;
    errEmployee: string;
    errAmount: string;
  }
> = {
  uz: {
    title: "QO'LDA KIRITISH",
    subtitle: "Kirim, chiqim va ichki o'tkazmalarni qo'lda qayd etish",
    operationLabel: 'Operatsiya turi',
    employeeLabel: 'Xodim',
    employeePlaceholder: '-- Xodimni Tanlang --',
    paymentMethodLabel: "To'lov usuli",
    paymentPlaceholder: "-- To'lov usuli --",
    cash: 'Naqd',
    card: 'Karta',
    amountLabel: "Mablag' (UZS)",
    descLabel: 'Tavsif',
    descPlaceholder: 'Tavsif / Admin ruxsati xeshi',
    submitBtn: 'YUBORISH',
    errMethod: "To'lov usulini tanlang.",
    errEmployee: 'Xodimni tanlang.',
    errAmount: "Mablag' (UZS) 0 dan katta bo'lishi kerak.",
  },
  en: {
    title: 'MANUAL ENTRY',
    subtitle: 'Record manual income, expenses, and internal transfers',
    operationLabel: 'Operation type',
    employeeLabel: 'Employee',
    employeePlaceholder: '-- Select Employee --',
    paymentMethodLabel: 'Payment method',
    paymentPlaceholder: '-- Payment method --',
    cash: 'Cash',
    card: 'Card',
    amountLabel: 'Amount (UZS)',
    descLabel: 'Description',
    descPlaceholder: 'Description / Admin approval hash',
    submitBtn: 'SUBMIT',
    errMethod: 'Select a payment method.',
    errEmployee: 'Select an employee.',
    errAmount: 'Amount (UZS) must be greater than 0.',
  },
  ru: {
    title: 'РУЧНОЙ ВВОД',
    subtitle: 'Ручной учёт приходов, расходов и внутренних переводов',
    operationLabel: 'Тип операции',
    employeeLabel: 'Сотрудник',
    employeePlaceholder: '-- Выберите сотрудника --',
    paymentMethodLabel: 'Способ оплаты',
    paymentPlaceholder: '-- Способ оплаты --',
    cash: 'Нал',
    card: 'Карта',
    amountLabel: 'Сумма (UZS)',
    descLabel: 'Описание',
    descPlaceholder: 'Описание / Хэш разрешения админа',
    submitBtn: 'ОТПРАВИТЬ',
    errMethod: 'Выберите способ оплаты.',
    errEmployee: 'Выберите сотрудника.',
    errAmount: 'Сумма (UZS) должна быть больше 0.',
  },
};

export function ManualEntryCard({ onSubmitEntry }: ManualEntryCardProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  const [operationType, setOperationType] = useState<ManualOperationType>(
    MANUAL_OPERATION_TYPES[0]
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'' | 'cash' | 'card'>('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [employees, setEmployees] = useState<Employee[]>(getEmployeesList);

  useEffect(() => {
    const syncEmployees = () => setEmployees(getEmployeesList());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === EMPLOYEES_STORAGE_KEY || e.key === null) {
        syncEmployees();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const requiresEmployee = EMPLOYEE_OPERATIONS.has(operationType);
  const hidePaymentMethod = HIDE_PAYMENT_METHOD_OPERATIONS.has(operationType);

  const handleOperationChange = (nextOp: ManualOperationType) => {
    setOperationType(nextOp);
    if (!EMPLOYEE_OPERATIONS.has(nextOp)) {
      setSelectedEmployeeId('');
    }
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiresEmployee && !selectedEmployeeId) {
      setError(c.errEmployee);
      return;
    }

    const effectiveMethod: '' | 'cash' | 'card' =
      operationType === 'KIRIM (Karta hisobiga)'
        ? 'card'
        : operationType === "Naqd kassadan Kartaga o'tkazish"
          ? 'cash'
          : paymentMethod;

    const numericAmount = Number(amount);
    if (!effectiveMethod) {
      setError(c.errMethod);
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(c.errAmount);
      return;
    }

    const selectedEmp = requiresEmployee
      ? employees.find((emp) => emp.id === selectedEmployeeId)
      : undefined;

    onSubmitEntry({
      operationType,
      method: effectiveMethod,
      amount: numericAmount,
      description: description.trim(),
      selectedEmployeeId: selectedEmp?.id,
      selectedEmployeeName: selectedEmp?.fullName,
    });

    setAmount('');
    setDescription('');
    setSelectedEmployeeId('');
  };

  const numericPreview = Math.max(0, Number(amount) || 0);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
          <PlusCircle className="h-4.5 w-4.5" />
        </div>
        <div>
          <h2 className="text-sm font-extrabold tracking-wide text-slate-900 uppercase">
            {c.title}
          </h2>
          <p className="text-xs text-slate-500">{c.subtitle}</p>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* 1. Operatsiya turi */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {c.operationLabel}
          </label>
          <select
            value={operationType}
            onChange={(e) =>
              handleOperationChange(e.target.value as ManualOperationType)
            }
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
          >
            {MANUAL_OPERATION_TYPES.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>

        {/* Conditional Employee Selector for Salary / Advance / Loan */}
        {requiresEmployee && (
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <UserCheck className="h-3.5 w-3.5" />
              <span>{c.employeeLabel}</span>
            </label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => {
                setSelectedEmployeeId(e.target.value);
                if (error) setError(null);
              }}
              className="w-full cursor-pointer rounded-xl border border-emerald-400 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            >
              <option value="">{c.employeePlaceholder}</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 2. To'lov usuli (hidden for card income & cash-to-card transfer) */}
        {!hidePaymentMethod && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {c.paymentMethodLabel}
            </label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as '' | 'cash' | 'card')
              }
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            >
              <option value="">{c.paymentPlaceholder}</option>
              <option value="cash">{c.cash}</option>
              <option value="card">{c.card}</option>
            </select>
          </div>
        )}

        {/* 3. Mablag' (UZS) */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {c.amountLabel}
          </label>
          <div className="relative">
            <input
              type="number"
              min={0}
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-14 pl-3.5 text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
              UZS
            </span>
          </div>
          {numericPreview > 0 && (
            <p className="mt-1.5 text-right text-xs font-bold text-emerald-700 tabular-nums">
              {formatSpaceNumber(numericPreview)} UZS
            </p>
          )}
        </div>

        {/* 4. Tavsif */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {c.descLabel}
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={c.descPlaceholder}
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
          />
        </div>

        {/* 5. YUBORISH */}
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-emerald-700"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{c.submitBtn}</span>
        </button>
      </form>
    </section>
  );
}
