import { useLanguage } from '../i18n/LanguageContext';

interface BrandLogoProps {
  collapsed?: boolean;
  variant?: 'sidebar' | 'stacked';
  className?: string;
}

export function DeltaMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <img
      src="/delta-logo.png"
      alt="DELTA Edu & Visa logotipi"
      className={`object-contain select-none ${className}`}
      draggable={false}
    />
  );
}

export function BrandLogo({
  collapsed = false,
  variant = 'sidebar',
  className = '',
}: BrandLogoProps) {
  const { t } = useLanguage();

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <DeltaMark className="h-16 w-16" />
        <div className="mt-3 leading-tight">
          <span className="block text-xl font-extrabold tracking-tight text-slate-900">
            DELTA <span className="text-emerald-600">Edu &amp; Visa</span>
          </span>
          <span className="mt-1 block text-xs font-medium text-slate-400">
            {t.brand.subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} ${className}`}
    >
      <DeltaMark className="h-9 w-9 shrink-0" />
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-[15px] font-extrabold tracking-tight text-slate-900">
            DELTA <span className="text-emerald-600">Edu &amp; Visa</span>
          </p>
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
            {t.brand.subtitle}
          </p>
        </div>
      )}
    </div>
  );
}
