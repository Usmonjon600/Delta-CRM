import { FileText, LayoutDashboard, Menu, MessageSquare, Settings, Tags, Users, Wallet } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { NavSection } from './Sidebar';

interface HeaderProps {
  title: string;
  subtitle?: string;
  periodLabel?: string;
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
}

const SECTION_ICON: Record<NavSection, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  employees: Users,
  applications: FileText,
  serviceTypes: Tags,
  messages: MessageSquare,
  finance: Wallet,
  settings: Settings,
};

export function Header({
  title,
  subtitle,
  periodLabel,
  activeSection,
  onOpenMobileMenu,
}: HeaderProps) {
  const Icon = SECTION_ICON[activeSection] ?? LayoutDashboard;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-[73px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Menyuni ochish"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-slate-500 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {periodLabel && (
            <div className="hidden items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-800 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{periodLabel}</span>
            </div>
          )}

          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
