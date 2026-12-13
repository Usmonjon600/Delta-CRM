import { useLanguage } from '../../i18n/LanguageContext';

interface ClientsHeaderProps {
  onAddNew: () => void;
}

export function ClientsHeader({ onAddNew }: ClientsHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
          {t.clients.heading}
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          {t.clients.description}
        </p>
      </div>

      <button
        type="button"
        onClick={onAddNew}
        className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98]"
      >
        {t.clients.addNewBtn}
      </button>
    </div>
  );
}
