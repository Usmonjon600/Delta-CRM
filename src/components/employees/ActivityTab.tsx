import { CheckCircle2, ClipboardList, Clock, Users } from 'lucide-react';
import type { PeriodType } from '../../types/dashboard';
import type { EmployeeActivityRecord } from '../../types/employees';

interface ActivityTabProps {
  period: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  activities: EmployeeActivityRecord[];
}

const PERIOD_BUTTONS: { value: PeriodType; label: string }[] = [
  { value: 'daily', label: 'Kunlik' },
  { value: 'monthly', label: 'Oylik' },
  { value: 'yearly', label: 'Yillik' },
];

export function ActivityTab({
  period,
  onPeriodChange,
  activities,
}: ActivityTabProps) {
  const totalTasks = activities.reduce((s, a) => s + a.tasksCompleted, 0);
  const totalApps = activities.reduce((s, a) => s + a.applicationsHandled, 0);
  const avgEfficiency =
    activities.length > 0
      ? Math.round(
          activities.reduce((s, a) => s + a.efficiencyPercent, 0) /
            activities.length
        )
      : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Xodimlar ish faoliyati va samaradorlik
          </h2>
          <p className="text-xs text-slate-500">
            Tanlangan davr bo‘yicha bajarilgan vazifalar va mijozlar bilan ishlash ko‘rsatkichlari
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Faoliyat davr filtri"
          className="inline-flex w-fit rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
        >
          {PERIOD_BUTTONS.map((btn) => {
            const isActive = period === btn.value;
            return (
              <button
                key={btn.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onPeriodChange(btn.value)}
                className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Bajarilgan vazifalar
            </span>
            <ClipboardList className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {totalTasks} ta
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Ko‘rib chiqilgan arizalar
            </span>
            <Users className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {totalApps} ta
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-800">
              O‘rtacha samaradorlik
            </span>
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {avgEfficiency}%
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-6 py-3.5">Xodim</th>
                <th className="px-4 py-3.5 text-center">Vazifalar</th>
                <th className="px-4 py-3.5 text-center">Arizalar / Mijozlar</th>
                <th className="px-4 py-3.5">Samaradorlik</th>
                <th className="px-6 py-3.5">So‘nggi faollik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((act) => (
                <tr key={act.employeeId} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-6 py-4">
                    <p className="font-semibold text-slate-900">
                      {act.employeeName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {act.role} · <span className="font-mono">{act.employeeCode}</span>
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center font-semibold text-slate-800 tabular-nums">
                    {act.tasksCompleted} / {act.tasksTotal}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center text-xs font-medium text-slate-700 tabular-nums">
                    {act.applicationsHandled} ariza · {act.clientsConsulted} mijoz
                  </td>
                  <td className="min-w-[170px] px-4 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${act.efficiencyPercent}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs font-bold text-emerald-700 tabular-nums">
                        {act.efficiencyPercent}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-medium text-slate-800">
                      {act.recentAction}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {act.lastActiveTime}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
