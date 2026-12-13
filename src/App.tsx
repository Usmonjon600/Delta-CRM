import { useMemo, useState } from 'react';
import { FinanceChart } from './components/FinanceChart';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { PeriodFilter } from './components/PeriodFilter';
import { Sidebar, type NavSection } from './components/Sidebar';
import { TransactionsTable } from './components/TransactionsTable';
import { EmployeesPanel } from './components/employees/EmployeesPanel';
import { getDashboardStats } from './services/dashboardService';
import type { PeriodType } from './types/dashboard';

function getDefaultDateForPeriod(period: PeriodType): string {
  const now = new Date();
  switch (period) {
    case 'daily':
      return now.toISOString().slice(0, 10);
    case 'monthly':
      return now.toISOString().slice(0, 7);
    case 'yearly':
      return String(now.getFullYear());
  }
}

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Xorijda o‘qish va viza xizmatlari moliyaviy tahlili',
  },
  employees: {
    title: 'Xodimlar Reestri',
    subtitle: 'Xodimlar, balans, bedjik va ish faoliyati boshqaruvi',
  },
  applications: {
    title: 'Mijozlar & Arizalar',
    subtitle: 'Universitet va viza arizalari oqimi',
  },
  visa: {
    title: 'Viza Bo‘limi',
    subtitle: 'Elchixona navbatlari va hujjatlar holati',
  },
  finance: {
    title: 'Moliya',
    subtitle: 'Kassa, shartnomalar va xarajatlar nazorati',
  },
  settings: {
    title: 'Sozlamalar',
    subtitle: 'Tizim parametrlari va ruxsatlar',
  },
};

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('employees');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [period, setPeriod] = useState<PeriodType>('monthly');
  const [selectedDates, setSelectedDates] = useState<Record<PeriodType, string>>(() => ({
    daily: getDefaultDateForPeriod('daily'),
    monthly: getDefaultDateForPeriod('monthly'),
    yearly: getDefaultDateForPeriod('yearly'),
  }));

  const currentDateKey = selectedDates[period];

  const stats = useMemo(
    () => getDashboardStats(period, currentDateKey),
    [period, currentDateKey]
  );

  const handleDateChange = (newDate: string) => {
    setSelectedDates((prev) => ({
      ...prev,
      [period]: newDate,
    }));
  };

  const meta = SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          periodLabel={activeSection === 'dashboard' ? stats.periodLabel : undefined}
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeSection === 'dashboard' && (
            <>
              <PeriodFilter
                period={period}
                onPeriodChange={setPeriod}
                selectedDate={currentDateKey}
                onDateChange={handleDateChange}
              />

              <KpiCards kpis={stats.kpis} />

              <FinanceChart
                data={stats.chartData}
                period={stats.period}
                periodLabel={stats.periodLabel}
              />

              <TransactionsTable
                transactions={stats.transactions}
                periodLabel={stats.periodLabel}
              />
            </>
          )}

          {activeSection === 'employees' && <EmployeesPanel />}

          {activeSection !== 'dashboard' && activeSection !== 'employees' && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
              <p className="mt-1 text-sm text-slate-500">
                Ushbu bo‘lim keyingi bosqichda faollashtiriladi. Hozircha{' '}
                <button
                  type="button"
                  onClick={() => setActiveSection('employees')}
                  className="cursor-pointer font-semibold text-emerald-600 hover:underline"
                >
                  Xodimlar Reestri
                </button>{' '}
                yoki{' '}
                <button
                  type="button"
                  onClick={() => setActiveSection('dashboard')}
                  className="cursor-pointer font-semibold text-emerald-600 hover:underline"
                >
                  Dashboard
                </button>{' '}
                bo‘limlaridan foydalanishingiz mumkin.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
