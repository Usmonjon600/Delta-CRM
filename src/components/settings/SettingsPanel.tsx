import { Eye, Moon, Settings, Sun, Type } from 'lucide-react';
import {
  useSettings,
  type FontSizeOption,
  type ThemeMode,
} from '../../context/SettingsContext';
import { useLanguage } from '../../i18n/LanguageContext';

export function SettingsPanel() {
  const { t } = useLanguage();
  const {
    theme,
    setTheme,
    eyeProtection,
    setEyeProtection,
    fontSize,
    setFontSize,
  } = useSettings();

  const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: t.settingsPanel.themeLight, icon: Sun },
    { value: 'dark', label: t.settingsPanel.themeDark, icon: Moon },
  ];

  const fontSizeOptions: { value: FontSizeOption; label: string }[] = [
    { value: 'small', label: t.settingsPanel.fontSmall },
    { value: 'medium', label: t.settingsPanel.fontMedium },
    { value: 'large', label: t.settingsPanel.fontLarge },
  ];

  return (
    <div className="space-y-5">
      {/* Section Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {t.settingsPanel.heading}
          </h2>
          <p className="text-sm text-slate-500">
            {t.settingsPanel.description}
          </p>
        </div>
      </div>

      {/* Settings Card */}
      <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {/* 1. Ranglar mavzusi */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t.settingsPanel.themeTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t.settingsPanel.themeDescription}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label={t.settingsPanel.themeTitle}
            className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const isActive = theme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Ko'z himoyasi (Tungi Filtr) */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t.settingsPanel.eyeProtectionTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t.settingsPanel.eyeProtectionDescription}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={eyeProtection}
            aria-label={t.settingsPanel.eyeProtectionTitle}
            onClick={() => setEyeProtection(!eyeProtection)}
            className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
              eyeProtection ? 'bg-emerald-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                eyeProtection ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 3. Matn o'lchami */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Type className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t.settingsPanel.fontSizeTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t.settingsPanel.fontSizeDescription}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label={t.settingsPanel.fontSizeTitle}
            className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            {fontSizeOptions.map((opt) => {
              const isActive = fontSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFontSize(opt.value)}
                  className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
