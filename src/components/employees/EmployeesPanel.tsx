import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { PeriodType } from '../../types/dashboard';
import type { Employee, EmployeePanelTab } from '../../types/employees';
import {
  EMPLOYEES_STORAGE_KEY,
  EMPLOYEES_SYNC_EVENT,
  generateNextEmployeeCode,
  getEmployeeBalances,
  getEmployeeWorkLogs,
  INITIAL_EMPLOYEES,
  type EmployeeBalanceAdjustment,
} from '../../services/employeesService';
import { OPERATOR_ORDERS_SYNC_EVENT } from '../../services/operatorService';
import {
  SHIFT_LOGS_STORAGE_KEY,
  SHIFT_SYNC_EVENT,
} from '../../services/shiftService';
import {
  getTreasuryEntries,
  TREASURY_STORAGE_KEY,
  TREASURY_SYNC_EVENT,
} from '../../services/treasuryService';
import { ActivityTab } from './ActivityTab';
import { BadgeTab } from './BadgeTab';
import { BalanceTab } from './BalanceTab';
import type { EmployeeFormPayload } from './EmployeeModal';
import { EmployeesTab } from './EmployeesTab';
import { NotificationsRequestsTab } from './NotificationsRequestsTab';

const TABS: { id: EmployeePanelTab; label: string }[] = [
  { id: 'employees', label: 'XODIMLAR' },
  { id: 'balance', label: 'BALANS' },
  { id: 'badge', label: 'BEDJIK' },
  { id: 'requests', label: "BILDIRISHNOMALAR VA SO'ROVLAR" },
  { id: 'activity', label: 'ISH FAOLIYATI' },
];

const PAID_STORAGE_KEY = 'delta_crm_paid_adjustments_v1';

function loadStoredEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return INITIAL_EMPLOYEES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_EMPLOYEES;
    return parsed
      .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
      .map((item) => {
        const base =
          INITIAL_EMPLOYEES.find((d) => d.id === item.id || d.code === item.code) ??
          INITIAL_EMPLOYEES[0];
        return {
          ...base,
          ...item,
          fullName:
            typeof item.fullName === 'string' && item.fullName
              ? item.fullName
              : base.fullName,
          code:
            typeof item.code === 'string' && item.code ? item.code : base.code,
          login:
            typeof item.login === 'string' && item.login ? item.login : base.login,
          password:
            typeof item.password === 'string' && item.password
              ? item.password
              : base.password,
          pinCode:
            typeof item.pinCode === 'string' && item.pinCode
              ? item.pinCode
              : base.pinCode,
          workStart:
            typeof item.workStart === 'string' && item.workStart
              ? item.workStart
              : '09:00',
          workEnd:
            typeof item.workEnd === 'string' && item.workEnd
              ? item.workEnd
              : '18:00',
        };
      });
  } catch {
    return INITIAL_EMPLOYEES;
  }
}

function loadStoredPaidAdjustments(): Record<
  string,
  EmployeeBalanceAdjustment
> {
  try {
    const raw = localStorage.getItem(PAID_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Record<string, EmployeeBalanceAdjustment> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === 'number') {
        result[key] = { balancePaid: val, loanAdded: 0 };
      } else if (val && typeof val === 'object') {
        const obj = val as Partial<EmployeeBalanceAdjustment>;
        result[key] = {
          balancePaid: Number(obj.balancePaid) || 0,
          loanAdded: Number(obj.loanAdded) || 0,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

interface EmployeesPanelProps {
  onWatchEmployee?: (employee: Employee) => void;
}

export function EmployeesPanel({ onWatchEmployee }: EmployeesPanelProps) {
  const [activeTab, setActiveTab] = useState<EmployeePanelTab>('employees');
  const [employees, setEmployees] = useState<Employee[]>(loadStoredEmployees);
  const [period, setPeriod] = useState<PeriodType>('daily');
  const [paidAdjustments, setPaidAdjustments] = useState<
    Record<string, EmployeeBalanceAdjustment>
  >(loadStoredPaidAdjustments);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    const bump = () => setSyncVersion((v) => v + 1);
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === SHIFT_LOGS_STORAGE_KEY ||
        e.key === TREASURY_STORAGE_KEY ||
        e.key === 'delta_crm_operator_orders_v1' ||
        e.key === null
      ) {
        bump();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SHIFT_SYNC_EVENT, bump);
    window.addEventListener(OPERATOR_ORDERS_SYNC_EVENT, bump);
    window.addEventListener(TREASURY_SYNC_EVENT, bump);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SHIFT_SYNC_EVENT, bump);
      window.removeEventListener(OPERATOR_ORDERS_SYNC_EVENT, bump);
      window.removeEventListener(TREASURY_SYNC_EVENT, bump);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
      window.dispatchEvent(new Event(EMPLOYEES_SYNC_EVENT));
    } catch {
      // ignore storage quota errors
    }
  }, [employees]);

  useEffect(() => {
    try {
      localStorage.setItem(PAID_STORAGE_KEY, JSON.stringify(paidAdjustments));
    } catch {
      // ignore storage quota errors
    }
  }, [paidAdjustments]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const nextCode = useMemo(
    () => generateNextEmployeeCode(employees),
    [employees]
  );

  const balanceRecords = useMemo(() => {
    void syncVersion;
    return getEmployeeBalances(employees, period, paidAdjustments);
  }, [employees, period, paidAdjustments, syncVersion]);

  const workLogs = useMemo(() => {
    void syncVersion;
    return getEmployeeWorkLogs(employees);
  }, [employees, syncVersion]);

  const pendingRequestsCount = useMemo(() => {
    void syncVersion;
    return getTreasuryEntries().filter(
      (e) => (e.approvalStatus ?? 'APPROVED') === 'PENDING'
    ).length;
  }, [syncVersion]);

  const handleAddEmployee = (data: EmployeeFormPayload) => {
    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      code: generateNextEmployeeCode(employees),
      fullName: data.fullName,
      login: data.login,
      password: data.password,
      role: data.role,
      department: data.department,
      phone: '+998 90 000 00 00',
      salaryType: data.salaryType,
      salaryValue: data.salaryValue,
      baseSalary: data.baseSalary,
      pinCode: data.pinCode,
      workStart: data.workStart,
      workEnd: data.workEnd,
      avatarUrl: data.avatarUrl,
      bonusXp: 500,
      status: 'ACTIVE',
      ipAddress: `192.168.1.${Math.floor(20 + Math.random() * 200)}`,
      lastSeen: 'Hozir qo‘shildi',
    };
    setEmployees((prev) => [newEmp, ...prev]);
    setToastMessage(`${newEmp.fullName} (${newEmp.code}) tizimga qo‘shildi.`);
  };

  const handleUpdateEmployee = (id: string, data: EmployeeFormPayload) => {
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === id
          ? {
              ...emp,
              fullName: data.fullName,
              login: data.login,
              password: data.password,
              role: data.role,
              department: data.department,
              salaryType: data.salaryType,
              salaryValue: data.salaryValue,
              baseSalary: data.baseSalary,
              pinCode: data.pinCode,
              workStart: data.workStart,
              workEnd: data.workEnd,
              avatarUrl: data.avatarUrl,
              status: data.status,
            }
          : emp
      )
    );
    setToastMessage(`${data.fullName} ma’lumotlari saqlandi.`);
  };

  const handleDeleteEmployee = (id: string) => {
    const target = employees.find((emp) => emp.id === id);
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    setPaidAdjustments((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setToastMessage(
      target
        ? `${target.fullName} (${target.code}) tizimdan o‘chirildi.`
        : 'Xodim tizimdan o‘chirildi.'
    );
  };

  const handleToggleBlock = (id: string) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== id) return emp;
        return {
          ...emp,
          status: emp.status === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED',
        };
      })
    );
  };

  const handlePayEmployee = (
    employeeId: string,
    amount: number,
    mode: 'balance' | 'loan'
  ) => {
    setPaidAdjustments((prev) => {
      const current = prev[employeeId] ?? { balancePaid: 0, loanAdded: 0 };
      return {
        ...prev,
        [employeeId]:
          mode === 'loan'
            ? {
                balancePaid: current.balancePaid,
                loanAdded: current.loanAdded + amount,
              }
            : {
                balancePaid: current.balancePaid + amount,
                loanAdded: current.loanAdded,
              },
      };
    });
  };

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-1 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Bildirishnomani yopish"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="border-b border-slate-200">
        <nav
          className="-mb-px flex flex-wrap gap-6"
          aria-label="Xodimlar bo'limi tablari"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.5 text-sm font-semibold tracking-wide transition-colors ${
                  isActive
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {tab.id === 'requests' && pendingRequestsCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-extrabold text-white">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'employees' && (
        <EmployeesTab
          employees={employees}
          nextCode={nextCode}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteEmployee}
          onToggleBlock={handleToggleBlock}
          onWatchEmployee={onWatchEmployee}
        />
      )}

      {activeTab === 'balance' && (
        <BalanceTab
          period={period}
          onPeriodChange={setPeriod}
          records={balanceRecords}
          onPayEmployee={handlePayEmployee}
        />
      )}

      {activeTab === 'badge' && <BadgeTab employees={employees} />}

      {activeTab === 'requests' && (
        <NotificationsRequestsTab onStatusChanged={setToastMessage} />
      )}

      {activeTab === 'activity' && <ActivityTab workLogs={workLogs} />}
    </div>
  );
}
