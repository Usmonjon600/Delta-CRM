import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Pause,
  Play,
  Settings,
  Square,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { AuthUser } from '../../services/authService';
import { appendMessage } from '../../services/messagesService';
import {
  formatActualBreakDurationUz,
  formatBreakDurationUz,
  formatDurationHMS,
  formatDurationMS,
  getElapsedSeconds,
  getPauseRemainingSeconds,
  loadShiftState,
  recordShiftBreak,
  recordShiftEnd,
  recordShiftStart,
  saveShiftState,
  type OperatorShiftState,
} from '../../services/shiftService';
import { BrandLogo } from '../BrandLogo';
import { ConfirmCloseShiftModal } from '../ConfirmCloseShiftModal';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { MessagesCenter } from '../MessagesCenter';
import { ClientsPanel } from '../clients/ClientsPanel';
import { SettingsPanel } from '../settings/SettingsPanel';
import { OperatorWorkspace } from './OperatorWorkspace';
import { PauseShiftModal } from './PauseShiftModal';
import { ShiftPinModal } from './ShiftPinModal';

interface OperatorPanelProps {
  currentUser: AuthUser;
  onLogout: () => void;
  watchMode?: {
    onExitWatch: () => void;
  };
}

type OperatorSection = 'workspace' | 'clients' | 'messages' | 'settings';

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OperatorPanel({
  currentUser,
  onLogout,
  watchMode,
}: OperatorPanelProps) {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] =
    useState<OperatorSection>('workspace');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [shift, setShift] = useState<OperatorShiftState>(() =>
    loadShiftState(currentUser.id)
  );
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    saveShiftState(currentUser.id, shift);
  }, [currentUser.id, shift]);

  useEffect(() => {
    if (shift.status === 'idle') return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);

      setShift((prev) => {
        if (
          prev.status === 'paused' &&
          prev.pauseEndsAt !== null &&
          prev.pauseEndsAt !== undefined &&
          now >= prev.pauseEndsAt
        ) {
          const reason = prev.pauseReason || 'Tanaffus';
          const actualSeconds = prev.breakStartedAt
            ? Math.max(0, Math.floor((now - prev.breakStartedAt) / 1000))
            : (prev.pauseDurationMinutes ?? 1) * 60;
          const actualDurationLabel = formatActualBreakDurationUz(actualSeconds);
          recordShiftBreak(currentUser.id, actualSeconds);
          appendMessage(
            currentUser,
            `${reason} — Tanaffus vaqti: ${actualDurationLabel} — tanaffus yakunlandi, ish avtomatik davom ettirildi (${formatCurrentTime()})`,
            {
              breakReason: reason,
              breakDuration: actualDurationLabel,
              breakMinutes: Math.round(actualSeconds / 60),
            }
          );
          return {
            status: 'running',
            accumulatedSeconds: prev.accumulatedSeconds,
            lastResumedAt: now,
            pauseReason: undefined,
            pauseDurationMinutes: undefined,
            breakStartedAt: null,
            pauseEndsAt: null,
          };
        }
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [shift.status, currentUser]);

  const elapsedSeconds = getElapsedSeconds(shift, nowMs);
  const pauseRemainingSeconds = getPauseRemainingSeconds(shift, nowMs);

  const handleStartShiftSuccess = () => {
    const now = Date.now();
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
    appendMessage(currentUser, `Ishni boshladi (${formatCurrentTime()})`);
  };

  const handleConfirmPause = (reason: string, durationMinutes: number) => {
    const now = Date.now();
    setNowMs(now);
    const currentElapsed = getElapsedSeconds(shift, now);
    const durationLabel = formatBreakDurationUz(durationMinutes);
    setShift({
      status: 'paused',
      accumulatedSeconds: currentElapsed,
      lastResumedAt: null,
      pauseReason: reason,
      pauseDurationMinutes: durationMinutes,
      breakStartedAt: now,
      pauseEndsAt: now + Math.round(durationMinutes * 60 * 1000),
    });
    setPauseModalOpen(false);
    appendMessage(
      currentUser,
      `${reason} — Tanaffus vaqti: ${durationLabel} (${formatCurrentTime()})`,
      {
        breakReason: reason,
        breakDuration: durationLabel,
        breakMinutes: durationMinutes,
      }
    );
  };

  const handleManualResume = () => {
    const now = Date.now();
    setNowMs(now);
    const reason = shift.pauseReason || 'Tanaffus';
    const actualSeconds = shift.breakStartedAt
      ? Math.max(0, Math.floor((now - shift.breakStartedAt) / 1000))
      : 0;
    const actualDurationLabel = formatActualBreakDurationUz(actualSeconds);
    setShift({
      status: 'running',
      accumulatedSeconds: shift.accumulatedSeconds,
      lastResumedAt: now,
      pauseReason: undefined,
      pauseDurationMinutes: undefined,
      breakStartedAt: null,
      pauseEndsAt: null,
    });
    recordShiftBreak(currentUser.id, actualSeconds);
    appendMessage(
      currentUser,
      `${reason} — Tanaffus vaqti: ${actualDurationLabel} — ish davom ettirildi (${formatCurrentTime()})`,
      {
        breakReason: reason,
        breakDuration: actualDurationLabel,
        breakMinutes: Math.round(actualSeconds / 60),
      }
    );
  };

  const handleFinishShift = () => {
    const now = Date.now();
    if (shift.status === 'paused' && shift.breakStartedAt) {
      const ongoingBreak = Math.max(
        0,
        Math.floor((now - shift.breakStartedAt) / 1000)
      );
      recordShiftBreak(currentUser.id, ongoingBreak);
    }
    const finalElapsed = getElapsedSeconds(shift, now);
    recordShiftEnd(currentUser.id, finalElapsed, now);
    setPauseModalOpen(false);
    setConfirmCloseOpen(false);
    setShift({
      status: 'idle',
      accumulatedSeconds: 0,
      lastResumedAt: null,
      pauseReason: undefined,
      pauseDurationMinutes: undefined,
      breakStartedAt: null,
      pauseEndsAt: null,
    });
  };

  const navItems: {
    id: OperatorSection;
    label: string;
    icon: typeof Briefcase;
  }[] = [
    {
      id: 'workspace',
      label: 'Xizmatlar / Operatsiyalar markazi',
      icon: Briefcase,
    },
    { id: 'clients', label: t.nav.clients, icon: Users },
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

      {/* Operator Left Sidebar */}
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
              Operator menyusi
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

            {/* Shift Controls + Language Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              {shift.status !== 'idle' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                      shift.status === 'running'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                    }`}
                    title="Umumiy ish vaqti"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatDurationHMS(elapsedSeconds)}</span>
                  </div>

                  {shift.status === 'paused' && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                      <span className="max-w-[140px] truncate">
                        {shift.pauseReason || 'Tanaffus'}
                      </span>
                      <span className="font-mono font-bold tabular-nums">
                        {formatDurationMS(pauseRemainingSeconds)}
                      </span>
                    </div>
                  )}

                  {shift.status === 'running' ? (
                    <button
                      type="button"
                      onClick={() => setPauseModalOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-100"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      <span>To'xtatish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleManualResume}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Davom ettirish</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setConfirmCloseOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Tugatish</span>
                  </button>
                </div>
              )}

              <LanguageSwitcher />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeSection === 'workspace' &&
            (shift.status === 'idle' ? (
              <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
                  <Lock className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  Tizim qulflangan
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Ish smenasini ochish va xizmatlarni rasmiylashtirish uchun{' '}
                  <strong className="text-slate-700">ISHNI BOSHLASH</strong>{' '}
                  tugmasini bosing.
                </p>
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold tracking-wide text-white uppercase shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700"
                >
                  <Play className="h-4 w-4 fill-current" />
                  ISHNI BOSHLASH
                </button>
              </div>
            ) : (
              <OperatorWorkspace currentUser={currentUser} />
            ))}
          {activeSection === 'clients' && <ClientsPanel />}
          {activeSection === 'messages' && (
            <MessagesCenter currentUser={currentUser} />
          )}
          {activeSection === 'settings' && <SettingsPanel />}
        </main>
      </div>

      {pinModalOpen && (
        <ShiftPinModal
          operatorId={currentUser.id}
          operatorName={currentUser.fullName}
          onClose={() => setPinModalOpen(false)}
          onSuccess={handleStartShiftSuccess}
        />
      )}

      {pauseModalOpen && (
        <PauseShiftModal
          onClose={() => setPauseModalOpen(false)}
          onConfirm={handleConfirmPause}
        />
      )}

      {confirmCloseOpen && (
        <ConfirmCloseShiftModal
          roleLabel="OPERATOR"
          elapsedFormatted={formatDurationHMS(elapsedSeconds)}
          onCancel={() => setConfirmCloseOpen(false)}
          onConfirm={handleFinishShift}
        />
      )}
    </div>
  );
}
