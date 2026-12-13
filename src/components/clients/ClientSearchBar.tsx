import { Search } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface ClientSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function ClientSearchBar({ value, onChange }: ClientSearchBarProps) {
  const { t } = useLanguage();

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.clients.searchPlaceholder}
        className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm font-medium text-slate-800 shadow-2xs outline-none placeholder:text-xs placeholder:font-medium placeholder:tracking-wide placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
      />
    </div>
  );
}
