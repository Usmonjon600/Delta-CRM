import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Layers,
  ShieldCheck,
  Users,
  Vault,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { Language } from '../../i18n/translations';
import { DeltaMark } from '../BrandLogo';

interface LandingPageProps {
  onEnterLogin: () => void;
}

const COPY: Record<
  Language,
  {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    loginBtn: string;
    aboutTitle: string;
    aboutDesc: string;
    featuresTitle: string;
    features: { title: string; desc: string }[];
    rolesTitle: string;
    roles: { role: string; title: string; desc: string }[];
    footerText: string;
  }
> = {
  uz: {
    badge: 'DELTA · Boshqaruv tizimi',
    heroTitle: 'Xizmatlar, kassa va jamoani yagona tizimda boshqaring',
    heroSubtitle:
      'DELTA Xizmatlar — buyurtmalarni rasmiylashtirish, g‘azna nazorati, xodimlar smenasi va moliyaviy hisobotlarni avtomatlashtiruvchi zamonaviy boshqaruv platformasi.',
    loginBtn: 'Tizimga kirish',
    aboutTitle: 'Tizim haqida',
    aboutDesc:
      'Platforma xizmat ko‘rsatish markazlari va ofislarning kundalik ish jarayonini tezlashtirish, har bir kirim-chiqimni aniq hisobga olish va rahbariyatga real vaqtda shaffof tahlil berish uchun ishlab chiqilgan.',
    featuresTitle: 'Asosiy afzalliklar',
    features: [
      {
        title: 'Tezkor Xizmatlar Matritsasi',
        desc: 'Mijozni izlash, xizmat turini tanlash, avtomatik tannarx va ulush hisob-kitoblari bir oynada.',
      },
      {
        title: "G'azna va Z-Hisobot nazorati",
        desc: 'Kirim, chiqim, ichki o‘tkazmalar, naqd/karta qoldiqlari hamda bir klikda PDF kunlik hisobot.',
      },
      {
        title: 'Smena va PIN-kod xavfsizligi',
        desc: 'Har bir xodim shaxsiy login, parol va 4 xonali PIN-kod orqali ish smenasini boshlaydi.',
      },
      {
        title: 'Real vaqtda tahlil va eksport',
        desc: 'Kunlik, oylik, yillik moliyaviy ko‘rsatkichlar hamda Excel/CSV va PDF hisobotlar.',
      },
    ],
    rolesTitle: 'Qo‘llash sohalari va rollar',
    roles: [
      {
        role: 'ADMIN',
        title: 'Boshqaruv va Nazorat',
        desc: 'Moliyaviy dashboard, xodimlar reestri, xizmat narxlari, kuzatuv rejimi va aloqa markazi.',
      },
      {
        role: 'OPERATOR',
        title: 'Xizmatlarni Rasmiylashtirish',
        desc: 'Mijozlar bazasi bilan ishlash, buyurtma yaratish, jonli smena taymeri va kassaga yo‘naltirish.',
      },
      {
        role: 'CASHIER',
        title: "G'azna va Hisob-kitob",
        desc: 'Kutilayotgan to‘lovlarni tasdiqlash, qo‘lda kirim-chiqim kiritish, Z-hisobot va xodimlar hisoboti.',
      },
    ],
    footerText: 'DELTA Xizmatlar · Boshqaruv tizimi',
  },
  en: {
    badge: 'DELTA · Management System',
    heroTitle: 'Manage services, treasury, and team in one unified platform',
    heroSubtitle:
      'DELTA Xizmatlar is a modern management platform automating service orders, cash register control, employee shifts, and financial reporting.',
    loginBtn: 'Sign in',
    aboutTitle: 'About the system',
    aboutDesc:
      'Designed to streamline daily operations of service centers, track every inflow and outflow accurately, and provide transparent real-time analytics.',
    featuresTitle: 'Key advantages',
    features: [
      {
        title: 'Fast Service Matrix',
        desc: 'Client lookup, dynamic service types, automatic fees and revenue calculation in one view.',
      },
      {
        title: 'Treasury & Z-Report Control',
        desc: 'Cash/card balances, manual entries, internal transfers, and one-click PDF daily reports.',
      },
      {
        title: 'Shift & PIN Security',
        desc: 'Each employee starts shifts securely using personal credentials and a 4-digit PIN code.',
      },
      {
        title: 'Real-Time Analytics & Export',
        desc: 'Daily, monthly, and yearly KPIs with instant Excel/CSV and PDF exports.',
      },
    ],
    rolesTitle: 'Workspace & Roles',
    roles: [
      {
        role: 'ADMIN',
        title: 'Control & Oversight',
        desc: 'Financial dashboard, employee registry, service pricing, watch mode, and messaging center.',
      },
      {
        role: 'OPERATOR',
        title: 'Order Processing',
        desc: 'Client database, order creation, live shift timer, and instant cashier dispatch.',
      },
      {
        role: 'CASHIER',
        title: 'Treasury & Settlement',
        desc: 'Pending order approvals, manual entries, Z-report closure, and employee reports.',
      },
    ],
    footerText: 'DELTA Xizmatlar · Management System',
  },
  ru: {
    badge: 'DELTA · Система управления',
    heroTitle: 'Управляйте услугами, кассой и командой в единой системе',
    heroSubtitle:
      'DELTA Xizmatlar — современная платформа управления для автоматизации заказов, контроля кассы, смен сотрудников и финансовой отчётности.',
    loginBtn: 'Войти в систему',
    aboutTitle: 'О системе',
    aboutDesc:
      'Платформа разработана для ускорения ежедневной работы сервисных центров, точного учёта каждого прихода и расхода и прозрачной аналитики в реальном времени.',
    featuresTitle: 'Ключевые преимущества',
    features: [
      {
        title: 'Быстрая матрица услуг',
        desc: 'Поиск клиентов, выбор услуг, автоматический расчёт пошлин и доли в одном окне.',
      },
      {
        title: 'Контроль кассы и Z-отчёт',
        desc: 'Учёт наличных и карт, ручные операции, переводы и мгновенный PDF-отчёт за день.',
      },
      {
        title: 'Смены и PIN-безопасность',
        desc: 'Каждый сотрудник открывает смену с помощью личного логина, пароля и 4-значного PIN-кода.',
      },
      {
        title: 'Аналитика и экспорт',
        desc: 'Дневные, месячные и годовые показатели, а также выгрузка в Excel/CSV и PDF.',
      },
    ],
    rolesTitle: 'Сферы применения и роли',
    roles: [
      {
        role: 'ADMIN',
        title: 'Управление и контроль',
        desc: 'Финансовый дашборд, реестр сотрудников, тарифы услуг, режим наблюдения и чат.',
      },
      {
        role: 'OPERATOR',
        title: 'Оформление услуг',
        desc: 'База клиентов, создание заказов, живой таймер смены и отправка на оплату в кассу.',
      },
      {
        role: 'CASHIER',
        title: 'Касса и расчёты',
        desc: 'Подтверждение оплат, ручной ввод приходов/расходов, Z-отчёт и отчёты по сотрудникам.',
      },
    ],
    footerText: 'DELTA Xizmatlar · Система управления',
  },
};

const FEATURE_ICONS = [Layers, Vault, ShieldCheck, BarChart3];
const ROLE_ICONS = [ShieldCheck, Users, CreditCard];

export function LandingPage({ onEnterLogin }: LandingPageProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b1120] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#0b1120]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <DeltaMark className="h-9 w-9 shrink-0" />
            <div className="leading-tight">
              <p className="text-base font-extrabold tracking-tight text-white">
                DELTA <span className="text-emerald-400">Xizmatlar</span>
              </p>
              <p className="text-[11px] font-medium text-slate-400">
                Boshqaruv tizimi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onEnterLogin}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-emerald-600/30 transition-colors hover:bg-emerald-500"
            >
              <span>{c.loginBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="pointer-events-none absolute -top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          {/* Prominent Centered Brand Logo Block */}
          <div className="mx-auto mb-6 flex flex-col items-center justify-center">
            <div className="inline-flex shrink-0 items-center gap-4 rounded-3xl border border-slate-800 bg-[#151e31] px-6 py-4 shadow-xl shadow-black/40">
              <DeltaMark className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
              <div className="text-left leading-tight whitespace-nowrap">
                <p className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  DELTA <span className="text-emerald-400">Xizmatlar</span>
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{c.badge}</span>
                </p>
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {c.heroTitle}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            {c.heroSubtitle}
          </p>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onEnterLogin}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-emerald-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-500 active:scale-[0.99]"
            >
              <span>{c.loginBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* About & Features */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800 bg-[#151e31] p-6 shadow-xl shadow-black/30 sm:p-8">
          <h2 className="text-lg font-extrabold text-white">
            {c.aboutTitle}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
            {c.aboutDesc}
          </p>

          <h3 className="mt-8 text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
            {c.featuresTitle}
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.features.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-800 bg-[#1e293b]/70 p-4 transition-colors hover:border-emerald-500/40 hover:bg-[#1e293b]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-white">
                    {feat.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Roles / Use Cases */}
      <section className="mx-auto max-w-6xl px-4 py-8 pb-16 sm:px-6 lg:px-8">
        <h2 className="mb-4 text-sm font-extrabold tracking-wider text-slate-300 uppercase">
          {c.rolesTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {c.roles.map((item, idx) => {
            const Icon = ROLE_ICONS[idx % ROLE_ICONS.length];
            return (
              <div
                key={item.role}
                className="rounded-2xl border border-slate-800 bg-[#151e31] p-6 shadow-xl shadow-black/25"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400 ring-1 ring-emerald-500/30">
                    {item.role}
                  </span>
                  <Icon className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/90 bg-[#0b1120] py-5 text-center text-xs font-medium text-slate-400">
        {c.footerText}
      </footer>
    </div>
  );
}
