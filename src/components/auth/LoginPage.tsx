import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  loginWithCredentials,
  loginWithPin,
  type AuthErrorCode,
  type AuthUser,
} from '../../services/authService';
import { DeltaMark } from '../BrandLogo';
import { LanguageSwitcher } from '../LanguageSwitcher';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
  onBack?: () => void;
}

type LoginMode = 'credentials' | 'pin';

const LOGIN_MODE_STORAGE_KEY = 'delta_crm_login_mode_v1';

function loadStoredLoginMode(): LoginMode {
  try {
    return localStorage.getItem(LOGIN_MODE_STORAGE_KEY) === 'pin'
      ? 'pin'
      : 'credentials';
  } catch {
    return 'credentials';
  }
}

export function LoginPage({ onLoginSuccess, onBack }: LoginPageProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<LoginMode>(loadStoredLoginMode);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleModeChange = (nextMode: LoginMode) => {
    setMode(nextMode);
    setError(null);
    try {
      localStorage.setItem(LOGIN_MODE_STORAGE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  };

  const mapErrorMessage = (code: AuthErrorCode): string => {
    switch (code) {
      case 'EMPTY_FIELDS':
        return t.auth.errors.emptyFields;
      case 'INVALID_CREDENTIALS':
        return t.auth.errors.invalidCredentials;
      case 'INVALID_PIN':
        return t.auth.errors.invalidPin;
      case 'BLOCKED':
        return t.auth.errors.blocked;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    const result =
      mode === 'credentials'
        ? loginWithCredentials(login, password)
        : loginWithPin(pinCode);

    if (!result.ok) {
      setIsSubmitting(false);
      setError(mapErrorMessage(result.code));
      return;
    }

    onLoginSuccess(result.user);
  };

  const handlePinChange = (rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '').slice(0, 4);
    setPinCode(cleaned);
    if (error) setError(null);

    if (cleaned.length === 4) {
      const result = loginWithPin(cleaned);
      if (!result.ok) {
        setError(mapErrorMessage(result.code));
        setPinCode('');
        return;
      }
      onLoginSuccess(result.user);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 px-4 py-10">
      {/* Subtle decorative backdrop */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Top bar: optional back button + 3-language switcher */}
      {onBack && (
        <div className="fixed top-4 left-4 z-20 sm:top-6 sm:left-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>DELTA Xizmatlar</span>
          </button>
        </div>
      )}

      <div className="fixed top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageSwitcher />
      </div>

      {/* Centered Login Card */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-200/60">
        {/* Top Green Accent Bar */}
        <div className="h-1.5 w-full bg-emerald-600" />

        <div className="p-7 sm:p-8">
          {/* Brand Logo & Title */}
          <div className="flex flex-col items-center text-center">
            <DeltaMark className="h-16 w-16" />
            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
              DELTA <span className="text-emerald-600">Xizmatlar</span>
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {t.brand.subtitle}
            </p>
          </div>

          {/* 2-Mode Switch */}
          <div
            role="tablist"
            aria-label="Kirish rejimi"
            className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'credentials'}
              onClick={() => handleModeChange('credentials')}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'credentials'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              {t.auth.modeCredentials}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'pin'}
              onClick={() => handleModeChange('pin')}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === 'pin'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {t.auth.modePin}
            </button>
          </div>

          {/* Form */}
          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'credentials' ? (
              <>
                <div>
                  <label
                    htmlFor="login-username"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    {t.auth.loginLabel}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={login}
                      onChange={(e) => setLogin(e.target.value)}
                      placeholder={t.auth.loginPlaceholder}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.auth.pinLabel}
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    autoFocus
                    value={pinCode}
                    onChange={(e) => handlePinChange(e.target.value)}
                    placeholder={t.auth.pinPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3.5 pl-10 font-mono text-base tracking-[0.35em] text-slate-900 outline-none placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {t.auth.submitBtn}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-[11px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>DELTA Xizmatlar · {t.brand.subtitle}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
