import type { EmployeeWorkLog } from '../../types/employees';

interface ActivityTabProps {
  workLogs: EmployeeWorkLog[];
}

export function ActivityTab({ workLogs = [] }: ActivityTabProps) {
  if (!Array.isArray(workLogs) || workLogs.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-2xs">
        Ish faoliyatini ko‘rsatish uchun xodimlar topilmadi.
      </div>
    );
  }

  return (
    <section
      aria-label="Xodimlar ish faoliyati"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {workLogs.map((log) => {
        const initials = log.employeeName
          .split(' ')
          .slice(0, 2)
          .map((p) => p[0])
          .join('')
          .toUpperCase();

        return (
          <article
            key={log.employeeId}
            className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all hover:border-emerald-200 hover:shadow-md"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex min-w-0 items-center gap-3">
                {log.avatarUrl ? (
                  <img
                    src={log.avatarUrl}
                    alt={log.employeeName}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-emerald-200"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200/80">
                    {initials}
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold tracking-tight text-slate-900 uppercase">
                    {log.employeeName}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    {log.role}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  OY DAVOMIDA
                </p>
                <p className="mt-0.5 text-sm font-bold text-emerald-600 tabular-nums">
                  {log.monthlyTotalLabel}
                </p>
              </div>
            </div>

            {/* Daily Work Sessions */}
            <div className="mt-4 space-y-2.5">
              {log.sessions.map((session) => (
                <div
                  key={session.dateLabel}
                  className={`rounded-xl border px-3.5 py-2.5 transition-colors ${
                    session.isWorked
                      ? 'border-emerald-100 bg-emerald-50/35'
                      : 'border-slate-100 bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      {session.dateLabel}
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        session.isWorked ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {session.workedLabel}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                    <p className="text-slate-500">
                      <span className="font-medium text-slate-400">Vaqt: </span>
                      <span
                        className={
                          session.isWorked
                            ? 'font-semibold text-slate-700'
                            : 'font-medium text-amber-700'
                        }
                      >
                        {session.timeRange}
                      </span>
                    </p>
                    <p className="text-slate-500">
                      <span className="font-medium text-slate-400">Tanaffus: </span>
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {session.breakLabel}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
