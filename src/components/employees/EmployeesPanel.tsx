import { useMemo, useState } from 'react';
import type { PeriodType } from '../../types/dashboard';
import type { Employee, EmployeePanelTab } from '../../types/employees';
import {
  getEmployeeActivities,
  getEmployeeBalances,
  INITIAL_EMPLOYEES,
} from '../../services/employeesService';
import { ActivityTab } from './ActivityTab';
import { BadgeTab } from './BadgeTab';
import { BalanceTab } from './BalanceTab';
import { EmployeesTab } from './EmployeesTab';

const TABS: { id: EmployeePanelTab; label: string }[] = [
  { id: 'employees', label: 'XODIMLAR' },
  { id: 'balance', label: 'BALANS' },
  { id: 'badge', label: 'BEDJIK' },
  { id: 'activity', label: 'ISH FAOLIYATI' },
];

export function EmployeesPanel() {
  const [activeTab, setActiveTab] = useState<EmployeePanelTab>('employees');
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [period, setPeriod] = useState<PeriodType>('daily');
  const [paidAdjustments, setPaidAdjustments] = useState<Record<string, number>>(
    {}
  );

  const balanceRecords = useMemo(
    () => getEmployeeBalances(employees, period, paidAdjustments),
    [employees, period, paidAdjustments]
  );

  const activityRecords = useMemo(
    () => getEmployeeActivities(employees, period),
    [employees, period]
  );

  const handleAddEmployee = (
    data: Omit<Employee, 'id' | 'ipAddress' | 'lastSeen'>
  ) => {
    const newEmp: Employee = {
      ...data,
      id: `emp-${Date.now()}`,
      ipAddress: `192.168.1.${Math.floor(20 + Math.random() * 200)}`,
      lastSeen: 'Hozir qo‘shildi',
    };
    setEmployees((prev) => [newEmp, ...prev]);
  };

  const handleUpdateEmployee = (
    id: string,
    data: Omit<Employee, 'id' | 'ipAddress' | 'lastSeen'>
  ) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, ...data } : emp))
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

  const handlePayEmployee = (employeeId: string, amount: number) => {
    setPaidAdjustments((prev) => ({
      ...prev,
      [employeeId]: (prev[employeeId] ?? 0) + amount,
    }));
  };

  return (
    <div className="space-y-6">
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
                className={`cursor-pointer border-b-2 px-1 pb-3.5 text-sm font-semibold tracking-wide transition-colors ${
                  isActive
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'employees' && (
        <EmployeesTab
          employees={employees}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onToggleBlock={handleToggleBlock}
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

      {activeTab === 'activity' && (
        <ActivityTab
          period={period}
          onPeriodChange={setPeriod}
          activities={activityRecords}
        />
      )}
    </div>
  );
}
