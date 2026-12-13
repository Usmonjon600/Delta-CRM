import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'light' | 'dark';
export type FontSizeOption = 'small' | 'medium' | 'large';

interface SettingsState {
  theme: ThemeMode;
  eyeProtection: boolean;
  fontSize: FontSizeOption;
}

interface SettingsContextValue extends SettingsState {
  setTheme: (theme: ThemeMode) => void;
  setEyeProtection: (enabled: boolean) => void;
  setFontSize: (size: FontSizeOption) => void;
}

const SETTINGS_STORAGE_KEY = 'delta_crm_settings_v1';

const DEFAULT_SETTINGS: SettingsState = {
  theme: 'light',
  eyeProtection: false,
  fontSize: 'medium',
};

const FONT_SIZE_PX: Record<FontSizeOption, string> = {
  small: '14px',
  medium: '16px',
  large: '18px',
};

function loadStoredSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === 'dark' ? 'dark' : 'light',
      eyeProtection: Boolean(parsed?.eyeProtection),
      fontSize:
        parsed?.fontSize === 'small' || parsed?.fontSize === 'large'
          ? parsed.fontSize
          : 'medium',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(loadStoredSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }

    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.style.fontSize = FONT_SIZE_PX[settings.fontSize];
  }, [settings]);

  const setTheme = (theme: ThemeMode) =>
    setSettings((prev) => ({ ...prev, theme }));

  const setEyeProtection = (eyeProtection: boolean) =>
    setSettings((prev) => ({ ...prev, eyeProtection }));

  const setFontSize = (fontSize: FontSizeOption) =>
    setSettings((prev) => ({ ...prev, fontSize }));

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        setTheme,
        setEyeProtection,
        setFontSize,
      }}
    >
      {children}
      {settings.eyeProtection && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9999]"
          style={{ backgroundColor: 'rgba(255, 185, 75, 0.14)' }}
        />
      )}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return ctx;
}
