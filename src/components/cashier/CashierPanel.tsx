import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Play,
  ReceiptText,
  Settings,
  Users,
  Vault,
  X,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import type { AuthUser } from '../../services/authService';
import {
  getOperatorOrders,
  OPERATOR_ORDERS_SYNC_EVENT,
  updateOperatorOrderStatus,
  type OperatorOrder,
} from '../../services/operatorService';
import {
  formatDurationHMS,
  getElapsedSeconds,
  loadShiftState,
  recordShiftEnd,
  recordShiftStart,
  saveShiftState,
  type OperatorShiftState,
} from '../../services/shiftService';
import { downloadDailyReportPdf } from '../../services/dailyReportPdf';
import { appendMessage } from '../../services/messagesService';
import {
  addTreasuryEntry,
  CASHIER_NOTIFICATIONS_KEY,
  closeTreasuryShift,
  dismissCashierNotification,
  formatSpaceNumber,
  getCashierNotifications,
  getTreasuryEntries,
  getTreasurySummary,
  TREASURY_SHIFT_CUTOFF_KEY,
  TREASURY_STORAGE_KEY,
  TREASURY_SYNC_EVENT,
  type CashierTreasuryNotification,
  type ManualOperationType,
  type TreasuryEntry,
  type TreasurySummary,
} from '../../services/treasuryService';
import { BrandLogo } from '../BrandLogo';
import { ConfirmCloseShiftModal } from '../ConfirmCloseShiftModal';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { MessagesCenter } from '../MessagesCenter';
import { ReceiptModal } from '../ReceiptModal';
import { ClientsPanel } from '../clients/ClientsPanel';
import { ShiftPinModal } from '../operator/ShiftPinModal';
import { SettingsPanel } from '../settings/SettingsPanel';
import { CashierKpiCards } from './CashierKpiCards';
import { DailyReportModal } from './DailyReportModal';
import { ManualEntryCard } from './ManualEntryCard';
import { PendingApprovalsSection } from './PendingApprovalsSection';
import { TransactionsReportsSection } from './TransactionsReportsSection';
import { ZReportModal } from './ZReportModal';

interface CashierPanelProps {
  currentUser: AuthUser;
  onLogout: () => void;
  watchMode?: {
    onExitWatch: () => void;
  };
}

type CashierSection = 'treasury' | 'reports' | 'clients' | 'messages' | 'settings';

const CASHIER_SHIFT_COPY: Record<
  Language,
  {
    treasuryLabel: string;
    reportsLabel: string;
    menuTitle: string;
    lockedTitle: string;
    lockedDescPrefix: string;
    lockedDescSuffix: string;
    startShiftBtn: string;
    zReportBtn: string;
  }
> = {
  uz: {
    treasuryLabel: "G'azna",
    reportsLabel: 'Tranzaksiyalar & Hisobot',
    menuTitle: 'Kassir menyusi',
    lockedTitle: 'Tizim qulflangan',
    lockedDescPrefix: 'Kassa smenasini ochish va operatsiyalarni bajarish uchun',
    lockedDescSuffix: 'tugmasini bosing.',
    startShiftBtn: 'ISHNI BOSHLASH',
    zReportBtn: 'Z-HISOBOT',
  },
  en: {
    treasuryLabel: 'Treasury',
    reportsLabel: 'Transactions & Reports',
    menuTitle: 'Cashier menu',
    lockedTitle: 'System locked',
    lockedDescPrefix: 'To open your cashier shift and manage transactions, press',
    lockedDescSuffix: '.',
    startShiftBtn: 'START SHIFT',
    zReportBtn: 'Z-REPORT',
  },
  ru: {
    treasuryLabel: 'Касса',
    reportsLabel: 'Транзакции и отчёты',
    menuTitle: 'Меню кассира',
    lockedTitle: 'Система заблокирована',
    lockedDescPrefix: 'Чтобы открыть смену кассира и работать с кассой, нажмите',
    lockedDescSuffix: '.',
    startShiftBtn: 'НАЧАТЬ РАБОТУ',
    zReportBtn: 'Z-ОТЧЁТ',
  },
};

export function CashierPanel({
  currentUser,
  onLogout,
  watchMode,
}: CashierPanelProps) {
  const { language, t } = useLanguage();
  const sc = CASHIER_SHIFT_COPY[language];
  const [activeSection, setActiveSection] =
    useState<CashierSection>('treasury');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [summary, setSummary] = useState<TreasurySummary>(getTreasurySummary);
  const [orders, setOrders] = useState<OperatorOrder[]>(getOperatorOrders);
  const [treasuryEntries, setTreasuryEntries] =
    useState<TreasuryEntry[]>(getTreasuryEntries);
  const [cashierNotifications, setCashierNotifications] = useState<
    CashierTreasuryNotification[]
  >(getCashierNotifications);
  const [submitToast, setSubmitToast] = useState<string | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<OperatorOrder | null>(null);

  const [shift, setShift] = useState<OperatorShiftState>(() =>
    loadShiftState(currentUser.id)
  );
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [zReportOpen, setZReportOpen] = useState(false);
  const [dailyReportOpen, setDailyReportOpen] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  useEffect(() => {
    saveShiftState(currentUser.id, shift);
  }, [currentUser.id, shift]);

  useEffect(() => {
    if (shift.status !== 'running') return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [shift.status]);

  const elapsedSeconds = getElapsedSeconds(shift, nowMs);
  const elapsedFormatted = formatDurationHMS(elapsedSeconds);

  const handleStartShiftSuccess = () => {
    const now = Date.now();
    const formattedTime = new Date(now).toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setNowMs(now);
    setShift({
      status: 'running',
      accumulatedSeconds: 0,
      lastResumedAt: now,
      pauseReason: undefined,
      pauseDurationMinutes: undefined,
      breakStartedAt: null,
      pauseEndsAt: null,
    });
    setPinModalOpen(false);
    recordShiftStart(currentUser.id, now);
    appendMessage(currentUser, `Ishni boshladi (${formattedTime})`);
  };

  const handleCloseShift = () => {
    const finalElapsed = getElapsedSeconds(shift, Date.now());
    recordShiftEnd(currentUser.id, finalElapsed);
    closeTreasuryShift(currentUser.fullName);
    setSummary(getTreasurySummary());
    setShift({
      status: 'idle',
      accumulatedSeconds: 0,
      lastResumedAt: null,
      pauseReason: undefined,
      pauseDurationMinutes: undefined,
      breakStartedAt: null,
      pauseEndsAt: null,
    });
    setZReportOpen(false);
    setDailyReportOpen(false);
    setConfirmCloseOpen(false);
  };

  useEffect(() => {
    if (!submitToast) return;
    const id = window.setTimeout(() => setSubmitToast(null), 4000);
    return () => window.clearTimeout(id);
  }, [submitToast]);

  useEffect(() => {
    const syncAll = () => {
      setSummary(getTreasurySummary());
      setOrders(getOperatorOrders());
      setTreasuryEntries(getTreasuryEntries());
      setCashierNotifications(getCashierNotifications());
    };

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === TREASURY_STORAGE_KEY ||
        e.key === TREASURY_SHIFT_CUTOFF_KEY ||
        e.key === CASHIER_NOTIFICATIONS_KEY ||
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
    const updated = updateOperatorOrderStatus(orderId, 'APPROVED', {
      id: currentUser.id,
      fullName: currentUser.fullName,
    });
    setOrders(updated);
    setSummary(getTreasurySummary());
    const approved = updated.find((o) => o.id === orderId);
    if (approved) {
      setReceiptOrder(approved);
    }
  };

  const handleRejectOrder = (orderId: string) => {
    const updated = updateOperatorOrderStatus(orderId, 'REJECTED');
    setOrders(updated);
    setSummary(getTreasurySummary());
  };

  const handleManualEntry = (payload: {
    operationType: ManualOperationType;
    method: 'cash' | 'card';
    amount: number;
    description: string;
    selectedEmployeeId?: string;
    selectedEmployeeName?: string;
  }) => {
    const updated = addTreasuryEntry({
      ...payload,
      cashierId: currentUser.id,
      cashierCode: currentUser.code,
      cashierName: currentUser.fullName,
    });
    setTreasuryEntries(updated);
    setSummary(getTreasurySummary());
    setSubmitToast("So'rov adminga tasdiqlash uchun yuborildi");
  };

  const navItems: {
    id: CashierSection;
    label: string;
    icon: typeof Vault;
  }[] = [
    { id: 'treasury', label: sc.treasuryLabel, icon: Vault },
    { id: 'reports', label: sc.reportsLabel, icon: BarChart3 },
    { id: 'clients', label: t.nav.clients, icon: Users },
    { id: 'messages', label: t.nav.messages, icon: MessageSquare },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const activeMeta = navItems.find((n) => n.id === activeSection) ?? navItems[0];
  const ActiveIcon = activeMeta.icon;
  const isLocked = shift.status === 'idle' && !watchMode;

  return (
    <>
      <div
        className={`flex h-screen overflow-hidden bg-slate-50 text-slate-900 ${
          dailyReportOpen ? 'no-print' : ''
        }`}
      >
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
              {sc.menuTitle}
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
          <div
            className={`mx-auto flex min-h-[73px] w-full items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8 ${
              activeSection === 'reports' ? 'max-w-none' : 'max-w-7xl'
            }`}
          >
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

            <div className="flex items-center gap-3">
              {shift.status !== 'idle' && (
                <div className="flex flex-col items-end gap-1">
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                    <span>LIVE: {elapsedFormatted}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setZReportOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
                  >
                    <ReceiptText className="h-3 w-3" />
                    <span>{sc.zReportBtn}</span>
                  </button>
                </div>
              )}

              <LanguageSwitcher />
            </div>
          </div>
        </header>

        <main
          className={`mx-auto w-full flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
            activeSection === 'reports' ? 'max-w-none' : 'max-w-7xl'
          }`}
        >
          {activeSection === 'treasury' &&
            (isLocked ? (
              <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                  <Lock className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  {sc.lockedTitle}
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  {sc.lockedDescPrefix}{' '}
                  <strong className="text-slate-700">{sc.startShiftBtn}</strong>{' '}
                  {sc.lockedDescSuffix}
                </p>
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold tracking-wide text-white uppercase shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {sc.startShiftBtn}
                </button>
              </div>
            ) : (
              <>
                {submitToast && (
                  <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs font-bold text-amber-900"
                  >
                    <span>{submitToast}</span>
                    <button
                      type="button"
                      onClick={() => setSubmitToast(null)}
                      className="cursor-pointer rounded-md p-1 text-amber-700 hover:bg-amber-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {cashierNotifications.slice(0, 3).map((notif) => {
                  const isApproved = notif.status === 'APPROVED';
                  return (
                    <div
                      key={notif.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                        isApproved
                          ? 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
                          : 'border-rose-200 bg-rose-50/90 text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isApproved ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                        <div>
                          <p className="font-bold">{notif.message}</p>
                          <p className="mt-0.5 text-[11px] opacity-85">
                            {formatSpaceNumber(notif.amount)} UZS ·{' '}
                            {notif.description}
                            {notif.rejectReason
                              ? ` (Sabab: ${notif.rejectReason})`
                              : ''}{' '}
                            · {notif.createdAt}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCashierNotifications(
                            dismissCashierNotification(notif.id)
                          )
                        }
                        aria-label="Yopish"
                        className="cursor-pointer rounded-md p-1 opacity-70 hover:opacity-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}

                <CashierKpiCards summary={summary} />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-8 xl:col-span-9">
                    <PendingApprovalsSection
                      orders={orders}
                      treasuryEntries={treasuryEntries}
                      onApprove={handleApproveOrder}
                      onReject={handleRejectOrder}
                    />
                  </div>
                  <div className="min-w-0 lg:col-span-4 xl:col-span-3">
                    <ManualEntryCard onSubmitEntry={handleManualEntry} />
                  </div>
                </div>
              </>
            ))}

          {activeSection === 'reports' && (
            <TransactionsReportsSection
              orders={orders}
              treasuryEntries={treasuryEntries}
            />
          )}

          {activeSection === 'clients' && <ClientsPanel />}

          {activeSection === 'messages' && (
            <MessagesCenter currentUser={currentUser} />
          )}

          {activeSection === 'settings' && <SettingsPanel />}
        </main>
      </div>
    </div>

      {pinModalOpen && (
        <ShiftPinModal
          operatorId={currentUser.id}
          operatorName={currentUser.fullName}
          onClose={() => setPinModalOpen(false)}
          onSuccess={handleStartShiftSuccess}
        />
      )}

      {zReportOpen && (
        <ZReportModal
          summary={summary}
          shiftElapsedFormatted={elapsedFormatted}
          onClose={() => setZReportOpen(false)}
          onOpenDailyReport={() => {
            downloadDailyReportPdf({
              summary,
              orders,
              treasuryEntries,
              language,
            });
          }}
          onCloseShift={() => setConfirmCloseOpen(true)}
        />
      )}

      {confirmCloseOpen && (
        <ConfirmCloseShiftModal
          roleLabel="CASHIER"
          elapsedFormatted={elapsedFormatted}
          onCancel={() => setConfirmCloseOpen(false)}
          onConfirm={handleCloseShift}
        />
      )}

      {dailyReportOpen && (
        <DailyReportModal
          summary={summary}
          orders={orders}
          treasuryEntries={treasuryEntries}
          cashierName={currentUser.fullName}
          onClose={() => setDailyReportOpen(false)}
        />
      )}

      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          cashierName={currentUser.fullName}
          onClose={() => setReceiptOrder(null)}
        />
      )}
    </>
  );
}
