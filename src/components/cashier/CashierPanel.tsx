import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Vault,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { AuthUser } from '../../services/authService';
import {
  getOperatorOrders,
  OPERATOR_ORDERS_SYNC_EVENT,
  updateOperatorOrderStatus,
  type OperatorOrder,
} from '../../services/operatorService';
import {
  getTreasurySummary,
  TREASURY_STORAGE_KEY,
  TREASURY_SYNC_EVENT,
  type TreasurySummary,
} from '../../services/treasuryService';
import { BrandLogo } from '../BrandLogo';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { MessagesCenter } from '../MessagesCenter';
import { SettingsPanel } from '../settings/SettingsPanel';
import { CashierKpiCards } from './CashierKpiCards';
import { PendingApprovalsSection } from './PendingApprovalsSection';

interface CashierPanelProps {
  currentUser: AuthUser;
  onLogout: () => void;
  watchMode?: {
    onExitWatch: () => void;
  };
}

type CashierSection = 'treasury' | 'messages' | 'settings';

export function CashierPanel({
  currentUser,
  onLogout,
  watchMode,
}: CashierPanelProps) {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] =
    useState<CashierSection>('treasury');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [summary, setSummary] = useState<TreasurySummary>(getTreasurySummary);
  const [orders, setOrders] = useState<OperatorOrder[]>(getOperatorOrders);

  useEffect(() => {
    const syncAll = () => {
      setSummary(getTreasurySummary());
      setOrders(getOperatorOrders());
    };

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === TREASURY_STORAGE_KEY ||
        e.key === 'delta_crm_operator_orders_v1' ||
        e.key === null
      ) {
        syncAll();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(TREASURY_SYNC_EVENT, syncAll);
    window.addEventListener(OPERATOR_ORDERS_SYNC_EVENT, syncAll);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(TREASURY_SYNC_EVENT, syncAll);
      window.removeEventListener(OPERATOR_ORDERS_SYNC_EVENT, syncAll);
    };
  }, []);

  const handleApproveOrder = (orderId: string) => {
    const updated = updateOperatorOrderStatus(orderId, 'APPROVED');
    setOrders(updated);
    setSummary(getTreasurySummary());
  };

  const handleRejectOrder = (orderId: string) => {
    const updated = updateOperatorOrderStatus(orderId, 'REJECTED');
    setOrders(updated);
    setSummary(getTreasurySummary());
  };

  const navItems: {
    id: CashierSection;
    label: string;
    icon: typeof Vault;
  }[] = [
    { id: 'treasury', label: "G'azna", icon: Vault },
    { id: 'messages', label: t.nav.messages, icon: MessageSquare },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const activeMeta = navItems.find((n) => n.id === activeSection) ?? navItems[0];
  const ActiveIcon = activeMeta.icon;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Cashier Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col justify-between border-r border-slate-200/90 bg-white transition-all duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } w-64 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div
          className={`flex h-[73px] shrink-0 items-center border-b border-slate-200/80 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo collapsed={collapsed} variant="sidebar" />
          {!collapsed && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {watchMode && (
          <div
            className={`mx-3 mt-3 rounded-xl border border-amber-300/90 bg-amber-50/90 p-3 shadow-2xs ${
              collapsed ? 'flex flex-col items-center p-2' : ''
            }`}
          >
            {collapsed ? (
              <button
                type="button"
                onClick={watchMode.onExitWatch}
                title="ADMIN REJIMIGA QAYTISH"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs hover:bg-emerald-700"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-amber-800 uppercase">
                  <Eye className="h-3.5 w-3.5 text-amber-600" />
                  <span>KUZATUV REJIMI</span>
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-slate-800">
                  {currentUser.fullName}
                </p>
                <button
                  type="button"
                  onClick={watchMode.onExitWatch}
                  className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>ADMIN REJIMIGA QAYTISH</span>
                </button>
              </>
            )}
          </div>
        )}

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Kassir menyusi
            </p>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileOpen(false);
                }}
                className={`group flex w-full cursor-pointer items-center rounded-xl py-2.5 text-left text-sm font-medium transition-all ${
                  collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } ${
                  isActive
                    ? 'border border-emerald-200 bg-emerald-50/90 text-emerald-700 shadow-2xs'
                    : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive
                      ? 'text-emerald-600'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && isActive && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto shrink-0 space-y-2 border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? t.auth.logoutBtn : undefined}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t.auth.logoutBtn}</span>}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 lg:flex"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>{t.nav.collapse}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex h-[73px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                  <ActiveIcon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                    {activeMeta.label}
                  </h1>
                  <p className="hidden text-xs text-slate-500 sm:block">
                    {currentUser.fullName} · {currentUser.role}
                  </p>
                </div>
              </div>
            </div>

            <LanguageSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeSection === 'treasury' && (
            <>
              <CashierKpiCards summary={summary} />

              <PendingApprovalsSection
                orders={orders}
                onApprove={handleApproveOrder}
                onReject={handleRejectOrder}
              />
            </>
          )}

          {activeSection === 'messages' && (
            <MessagesCenter currentUser={currentUser} />
          )}

          {activeSection === 'settings' && <SettingsPanel />}
        </main>
      </div>
    </div>
  );
}
