import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Tags,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';

export type NavSection =
  | 'dashboard'
  | 'employees'
  | 'applications'
  | 'serviceTypes'
  | 'messages'
  | 'finance'
  | 'settings';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout?: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useLanguage();

  const navItems: {
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'employees', label: t.nav.employees, icon: Users },
    { id: 'applications', label: t.nav.clients, icon: FileText },
    { id: 'serviceTypes', label: t.nav.serviceTypes, icon: Tags },
    { id: 'messages', label: t.nav.messages, icon: MessageSquare },
    { id: 'finance', label: t.nav.finance, icon: Wallet },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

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
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
              aria-label="Menyuni yopish"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Asosiy menyu">
          {!collapsed && (
            <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              {t.nav.menuTitle}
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
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full cursor-pointer items-center rounded-xl py-2.5 text-left text-sm font-medium transition-all ${
                  collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } ${
                  isActive
                    ? 'border border-emerald-200 bg-emerald-50/90 text-emerald-700 shadow-2xs'
                    : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 transition-colors ${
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
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={collapsed ? t.auth.logoutBtn : undefined}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{t.auth.logoutBtn}</span>}
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 lg:flex"
            aria-label={collapsed ? t.nav.expand : t.nav.collapse}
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
    </>
  );
}
