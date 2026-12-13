import { Download, GraduationCap, Printer, QrCode } from 'lucide-react';
import type { Employee } from '../../types/employees';

interface BadgeTabProps {
  employees: Employee[];
}

export function BadgeTab({ employees }: BadgeTabProps) {
  const handleDownloadBadge = (emp: Employee) => {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="220" viewBox="0 0 380 220">
      <rect width="380" height="220" rx="16" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
      <rect width="380" height="52" rx="16" fill="#059669"/>
      <text x="20" y="32" fill="#ffffff" font-family="Arial, sans-serif" font-size="16" font-weight="bold">DELTA Edu &amp; Visa</text>
      <text x="20" y="92" fill="#0f172a" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${emp.fullName}</text>
      <text x="20" y="118" fill="#059669" font-family="Arial, sans-serif" font-size="13" font-weight="bold">${emp.role} · ${emp.department}</text>
      <text x="20" y="152" fill="#64748b" font-family="monospace" font-size="13">ID: ${emp.code}</text>
      <text x="20" y="176" fill="#64748b" font-family="Arial, sans-serif" font-size="12">${emp.phone}</text>
    </svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bedjik-${emp.code.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Xodimlar ID-karta va bedjiklari
          </h2>
          <p className="text-xs text-slate-500">
            Har bir xodim uchun rasmiy ID-bedjikni chop etish yoki yuklab olish mumkin
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
        >
          <Printer className="h-4 w-4 text-emerald-600" />
          Barchasini chop etish
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {employees.map((emp) => {
          const initials = emp.fullName
            .split(' ')
            .slice(0, 2)
            .map((p) => p[0])
            .join('')
            .toUpperCase();

          return (
            <article
              key={emp.id}
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between bg-emerald-600 px-5 py-3.5 text-white">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  <span className="text-sm font-bold tracking-tight">
                    DELTA Edu &amp; Visa
                  </span>
                </div>
                <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs font-semibold">
                  {emp.code}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-bold text-emerald-700 ring-1 ring-emerald-200">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900">
                      {emp.fullName}
                    </h3>
                    <span className="mt-1 inline-flex rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {emp.role}
                    </span>
                    <p className="mt-1 text-xs text-slate-500">
                      Bo‘lim: <strong className="text-slate-700">{emp.department}</strong>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">
                      Aloqa raqami
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {emp.phone}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700">
                    <QrCode className="h-6 w-6" />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Chop etish
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadBadge(emp)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Yuklab olish
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
