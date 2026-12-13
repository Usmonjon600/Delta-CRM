import { useMemo, useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { BrandLogo, DeltaMark } from './components/BrandLogo';
import { FinanceChart } from './components/FinanceChart';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MessagesCenter } from './components/MessagesCenter';
import { PeriodFilter } from './components/PeriodFilter';
import { Sidebar, type NavSection } from './components/Sidebar';
import { TransactionsTable } from './components/TransactionsTable';
import { LoginPage } from './components/auth/LoginPage';
import { ClientsPanel } from './components/clients/ClientsPanel';
import { EmployeesPanel } from './components/employees/EmployeesPanel';
import { OperatorPanel } from './components/operator/OperatorPanel';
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

  if (currentUser.role === 'OPERATOR') {
    return (
      <OperatorPanel currentUser={currentUser} onLogout={handleLogout} />
    );
  }

  if (currentUser.role !== 'ADMIN') {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        {/* Shared Brand Header for Cashier / Other roles */}
        <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex h-[73px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <BrandLogo variant="sidebar" />
            <div className="flex items-center gap-2.5">
              <LanguageSwitcher />
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.auth.logoutBtn}
              </button>
            </div>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-10">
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
          </div>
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
    messages: {
      title: t.sections.messagesTitle,
      subtitle: `${currentUser.fullName} · ${currentUser.role}`,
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
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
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

          {activeSection === 'messages' && (
            <MessagesCenter currentUser={currentUser} />
          )}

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
