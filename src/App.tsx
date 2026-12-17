import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, LogOut, ShieldCheck } from 'lucide-react';
import { BrandLogo, DeltaMark } from './components/BrandLogo';
import { FinanceChart } from './components/FinanceChart';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MessagesCenter } from './components/MessagesCenter';
import { PeriodFilter } from './components/PeriodFilter';
import { Sidebar, type NavSection } from './components/Sidebar';
import { TransactionsTable } from './components/TransactionsTable';
import { LandingPage } from './components/auth/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { CashierPanel } from './components/cashier/CashierPanel';
import { ClientsPanel } from './components/clients/ClientsPanel';
import { EmployeesPanel } from './components/employees/EmployeesPanel';
import { OperatorPanel } from './components/operator/OperatorPanel';
import { ServiceTypesPanel } from './components/services/ServiceTypesPanel';
import { SettingsPanel } from './components/settings/SettingsPanel';
import { useLanguage } from './i18n/LanguageContext';
import {
  clearAuthSession,
  clearWatchTarget,
  getAuthSession,
  getWatchTarget,
  setWatchTarget,
  type AuthUser,
} from './services/authService';
import { getDashboardStats } from './services/dashboardService';
import { OPERATOR_ORDERS_SYNC_EVENT } from './services/operatorService';
import { TREASURY_SYNC_EVENT } from './services/treasuryService';
import type { PeriodType } from './types/dashboard';
import type { Employee } from './types/employees';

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

const AUTH_VIEW_STORAGE_KEY = 'delta_crm_auth_view_v1';

function loadShowLogin(): boolean {
  try {
    return localStorage.getItem(AUTH_VIEW_STORAGE_KEY) === 'login';
  } catch {
    return false;
  }
}

export function App() {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getAuthSession);
  const [showLogin, setShowLogin] = useState<boolean>(loadShowLogin);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_VIEW_STORAGE_KEY, showLogin ? 'login' : 'landing');
    } catch {
      // ignore storage errors
    }
  }, [showLogin]);
  const [watchTarget, setWatchTargetState] = useState<AuthUser | null>(
    getWatchTarget
  );
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [period, setPeriod] = useState<PeriodType>('monthly');
  const [syncVersion, setSyncVersion] = useState(0);
  const [selectedDates, setSelectedDates] = useState<Record<PeriodType, string>>(() => ({
    daily: getDefaultDateForPeriod('daily'),
    monthly: getDefaultDateForPeriod('monthly'),
    yearly: getDefaultDateForPeriod('yearly'),
  }));

  useEffect(() => {
    const bump = () => setSyncVersion((v) => v + 1);
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === 'delta_crm_operator_orders_v1' ||
        e.key === 'delta_crm_treasury_entries_v1' ||
        e.key === null
      ) {
        bump();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(OPERATOR_ORDERS_SYNC_EVENT, bump);
    window.addEventListener(TREASURY_SYNC_EVENT, bump);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(OPERATOR_ORDERS_SYNC_EVENT, bump);
      window.removeEventListener(TREASURY_SYNC_EVENT, bump);
    };
  }, []);

  const currentDateKey = selectedDates[period];

  const stats = useMemo(() => {
    void syncVersion;
    return getDashboardStats(period, currentDateKey);
  }, [period, currentDateKey, syncVersion]);

  const handleDateChange = (newDate: string) => {
    setSelectedDates((prev) => ({
      ...prev,
      [period]: newDate,
    }));
  };

  const handleLogout = () => {
    clearAuthSession();
    setWatchTargetState(null);
    setShowLogin(true);
    setCurrentUser(null);
  };

  const handleWatchEmployee = (emp: Employee) => {
    const target = setWatchTarget(emp);
    setWatchTargetState(target);
  };

  const handleExitWatch = () => {
    clearWatchTarget();
    setWatchTargetState(null);
  };

  if (!currentUser) {
    if (!showLogin) {
      return <LandingPage onEnterLogin={() => setShowLogin(true)} />;
    }
    return (
      <LoginPage
        onLoginSuccess={(user) => setCurrentUser(user)}
        onBack={() => setShowLogin(false)}
      />
    );
  }

  // Admin Watch Mode (Kuzatuv rejimi)
  if (currentUser.role === 'ADMIN' && watchTarget) {
    const targetRole = watchTarget.role.toUpperCase();
    if (targetRole === 'OPERATOR') {
      return (
        <OperatorPanel
          key={watchTarget.id}
          currentUser={watchTarget}
          onLogout={handleLogout}
          watchMode={{ onExitWatch: handleExitWatch }}
        />
      );
    }

    if (targetRole === 'CASHIER') {
      return (
        <CashierPanel
          key={watchTarget.id}
          currentUser={watchTarget}
          onLogout={handleLogout}
          watchMode={{ onExitWatch: handleExitWatch }}
        />
      );
    }

    return (
      <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
        <aside className="flex h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-200/90 bg-white">
          <div>
            <div className="flex h-[73px] items-center border-b border-slate-200/80 px-4">
              <BrandLogo variant="sidebar" />
            </div>

            <div className="mx-3 mt-3 rounded-xl border border-amber-300/90 bg-amber-50/90 p-3 shadow-2xs">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-amber-800 uppercase">
                <Eye className="h-3.5 w-3.5 text-amber-600" />
                <span>KUZATUV REJIMI</span>
              </div>
              <p className="mt-1 truncate text-xs font-semibold text-slate-800">
                {watchTarget.fullName}
              </p>
              <button
                type="button"
                onClick={handleExitWatch}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>ADMIN REJIMIGA QAYTISH</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 p-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.auth.logoutBtn}</span>
            </button>
          </div>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="flex h-[73px] items-center justify-between border-b border-slate-200/80 bg-white px-6">
            <div>
              <h1 className="text-base font-bold text-slate-900">
                {watchTarget.fullName} · {watchTarget.role}
              </h1>
              <p className="text-xs text-slate-500">
                ID: {watchTarget.code} · {watchTarget.login}
              </p>
            </div>
            <LanguageSwitcher />
          </header>

          <main className="flex flex-1 items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex w-fit items-center justify-center">
                <DeltaMark className="h-14 w-14" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {watchTarget.role} · {watchTarget.code}
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                {watchTarget.fullName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {t.auth.roleWorkspaceHint}
              </p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (currentUser.role === 'OPERATOR') {
    return (
      <OperatorPanel currentUser={currentUser} onLogout={handleLogout} />
    );
  }

  if (currentUser.role === 'CASHIER') {
    return (
      <CashierPanel currentUser={currentUser} onLogout={handleLogout} />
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
    serviceTypes: {
      title: t.sections.serviceTypesTitle,
      subtitle: t.sections.serviceTypesSubtitle,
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

          {activeSection === 'employees' && (
            <EmployeesPanel onWatchEmployee={handleWatchEmployee} />
          )}

          {activeSection === 'applications' && <ClientsPanel />}

          {activeSection === 'serviceTypes' && <ServiceTypesPanel />}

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
