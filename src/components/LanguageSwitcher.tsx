import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Language } from '../i18n/translations';

const LANG_OPTIONS: { code: Language; short: string; label: string }[] = [
  { code: 'uz', short: 'UZ', label: 'O‘zbek' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'ru', short: 'RU', label: 'Русский' },
];

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 p-1"
      role="group"
      aria-label="Tilni tanlash"
    >
      <Globe className="mx-1.5 h-3.5 w-3.5 text-emerald-600" />
      {LANG_OPTIONS.map((opt) => {
        const isActive = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            title={opt.label}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
              isActive
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-emerald-700 hover:bg-emerald-100/70 hover:text-emerald-900'
            }`}
          >
            {opt.short}
          </button>
        );
      })}
    </div>
  );
}
