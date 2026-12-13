import { useMemo, useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { DeltaMark } from './components/BrandLogo';
import { FinanceChart } from './components/FinanceChart';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { PeriodFilter } from './components/PeriodFilter';
import { Sidebar, type NavSection } from './components/Sidebar';
import { TransactionsTable } from './components/TransactionsTable';
import { LoginPage } from './components/auth/LoginPage';
import { ClientsPanel } from './components/clients/ClientsPanel';
import { EmployeesPanel } from './components/employees/EmployeesPanel';
import { SettingsPanel } from './components/settings/SettingsPanel';
import { useLanguage } from './i18n/LanguageContext';
import {
  clearAuthSession,
  getAuthSession,
  type AuthUser,
} from './services/authService';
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

export function App() {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getAuthSession);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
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

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  if (currentUser.role !== 'ADMIN') {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
        <div className="fixed top-4 right-4 z-20 sm:top-6 sm:right-6">
          <LanguageSwitcher />
        </div>

        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex w-fit items-center justify-center">
            <DeltaMark className="h-14 w-14" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            {currentUser.role} · {currentUser.code}
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            {currentUser.fullName}
          </h1>
          <p className="mt-1 text-sm font-medium text-emerald-700">
            {t.auth.roleWorkspaceTitle}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {t.auth.roleWorkspaceHint}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            {t.auth.logoutBtn}
          </button>
        </div>
      </div>
    );
  }

  const sectionMeta: Record<NavSection, { title: string; subtitle: string }> = {
    dashboard: {
      title: t.sections.dashboardTitle,
      subtitle: t.sections.dashboardSubtitle,
    },
    employees: {
      title: t.sections.employeesTitle,
      subtitle: t.sections.employeesSubtitle,
    },
    applications: {
      title: t.sections.clientsTitle,
      subtitle: t.sections.clientsSubtitle,
    },
    finance: {
      title: t.sections.financeTitle,
      subtitle: t.sections.financeSubtitle,
    },
    settings: {
      title: t.sections.settingsTitle,
      subtitle: t.sections.settingsSubtitle,
    },
  };

  const meta = sectionMeta[activeSection];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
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

          {activeSection === 'applications' && <ClientsPanel />}

          {activeSection === 'settings' && <SettingsPanel />}

          {activeSection === 'finance' && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{meta.subtitle}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
