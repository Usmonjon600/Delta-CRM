import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Search,
} from 'lucide-react';
import type { Employee, EmployeeStatus } from '../../types/employees';
import {
  EmployeeFormModal,
  type EmployeeFormPayload,
  EmployeeInspectModal,
} from './EmployeeModal';

interface EmployeesTabProps {
  employees: Employee[];
  nextCode: string;
  onAddEmployee: (data: EmployeeFormPayload) => void;
  onUpdateEmployee: (id: string, data: EmployeeFormPayload) => void;
  onDeleteEmployee: (id: string) => void;
  onToggleBlock: (id: string) => void;
}

const STATUS_STYLES: Record<EmployeeStatus, string> = {
  ONLINE: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  ACTIVE: 'bg-emerald-50/70 text-emerald-700 ring-1 ring-emerald-200/70',
  OFFLINE: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  BLOCKED: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};

const ROLE_STYLES: Record<string, string> = {
  ADMIN: 'bg-emerald-600 text-white',
  CASHIER: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  OPERATOR: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
};

export function EmployeesTab({
  employees,
  nextCode,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onToggleBlock,
}: EmployeesTabProps) {
  const [search, setSearch] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [inspectingEmployee, setInspectingEmployee] = useState<Employee | null>(
    null
  );

  const filtered = employees.filter((emp) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      emp.fullName.toLowerCase().includes(q) ||
      emp.code.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ism, ID yoki rol bo‘yicha qidirish..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
          />
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs font-medium text-slate-500">
            Jami xodimlar: <strong className="text-slate-800">{filtered.length}</strong>
          </span>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            title="Yangi xodim qo‘shish"
            aria-label="Yangi xodim qo‘shish"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/25 transition-all hover:scale-105 hover:bg-emerald-700 active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-6 py-3.5">Avatar</th>
                <th className="px-4 py-3.5">F.I.O / Identity</th>
                <th className="px-4 py-3.5">Roli</th>
                <th className="px-4 py-3.5">Holati &amp; IP</th>
                <th className="px-6 py-3.5 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => {
                const initials = emp.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();
                const isBlocked = emp.status === 'BLOCKED';

                return (
                  <tr
                    key={emp.id}
                    className={`transition-colors hover:bg-emerald-50/20 ${
                      isBlocked ? 'bg-rose-50/20' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 ring-2 ring-white">
                        {emp.avatarUrl ? (
                          <img
                            src={emp.avatarUrl}
                            alt={emp.fullName}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                        <span
                          className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
                            emp.status === 'ONLINE'
                              ? 'bg-emerald-500'
                              : emp.status === 'ACTIVE'
                                ? 'bg-emerald-400'
                                : emp.status === 'BLOCKED'
                                  ? 'bg-rose-500'
                                  : 'bg-slate-400'
                          }`}
                        />
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">{emp.fullName}</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">
                        {emp.code} · {emp.login}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          ROLE_STYLES[emp.role] ?? 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {emp.role}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_STYLES[emp.status]
                        }`}
                      >
                        {emp.status}
                      </span>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        IP: {emp.ipAddress}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingEmployee(emp)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          TAHRIRLASH
                        </button>
                        <button
                          type="button"
                          onClick={() => setInspectingEmployee(emp)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          KUZATISH
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBlock(emp.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            isBlocked
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {isBlocked ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              FAOL QILISH
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              BLOKLASH
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {(isAddOpen || editingEmployee) && (
        <EmployeeFormModal
          key={editingEmployee?.id ?? 'new'}
          employee={editingEmployee}
          existingLogins={employees.map((e) => e.login)}
          nextCode={nextCode}
          onClose={() => {
            setIsAddOpen(false);
            setEditingEmployee(null);
          }}
          onSave={(data) => {
            if (data.id) {
              onUpdateEmployee(data.id, data);
            } else {
              onAddEmployee(data);
            }
            setIsAddOpen(false);
            setEditingEmployee(null);
          }}
          onDelete={(id) => {
            onDeleteEmployee(id);
            setIsAddOpen(false);
            setEditingEmployee(null);
          }}
        />
      )}

      {inspectingEmployee && (
        <EmployeeInspectModal
          employee={inspectingEmployee}
          onClose={() => setInspectingEmployee(null)}
        />
      )}
    </div>
  );
}
