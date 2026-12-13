import { Pencil, Trash2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatUzs } from '../../services/clientsService';
import type { Client } from '../../types/clients';

interface ClientsTableProps {
  clients: Client[];
  onAddDebt: (client: Client) => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export function ClientsTable({
  clients,
  onAddDebt,
  onEdit,
  onDelete,
}: ClientsTableProps) {
  const { t } = useLanguage();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <th className="px-5 py-3.5">{t.clients.columns.fullName}</th>
              <th className="px-4 py-3.5">{t.clients.columns.phone}</th>
              <th className="px-4 py-3.5">{t.clients.columns.address}</th>
              <th className="px-4 py-3.5 text-right">{t.clients.columns.balance}</th>
              <th className="px-4 py-3.5 text-right">{t.clients.columns.debt}</th>
              <th className="px-4 py-3.5 text-center">{t.clients.columns.contracts}</th>
              <th className="px-5 py-3.5 text-right">{t.clients.columns.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clients.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  {t.clients.emptyState}
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr
                  key={client.id}
                  className="transition-colors hover:bg-emerald-50/20"
                >
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span className="font-semibold text-emerald-700">
                      {client.fullName}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-700">
                    {client.phone}
                  </td>

                  <td className="max-w-[220px] truncate px-4 py-3.5 text-xs text-slate-600">
                    {client.address}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold text-emerald-600 tabular-nums">
                    {formatUzs(client.balance)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums">
                    <span
                      className={
                        client.debt > 0 ? 'text-rose-600' : 'text-slate-500'
                      }
                    >
                      {formatUzs(client.debt)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-center">
                    <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/80 tabular-nums">
                      {client.contractsCount}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAddDebt(client)}
                        className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
                      >
                        {t.clients.actions.addDebt}
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(client)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-200 bg-sky-50/80 px-2.5 py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-100"
                      >
                        <Pencil className="h-3 w-3" />
                        {t.clients.actions.edit}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(client)}
                        title={t.clients.actions.deleteTitle}
                        aria-label={t.clients.actions.deleteTitle}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
