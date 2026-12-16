import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  addClientDebt,
  CLIENTS_STORAGE_KEY,
  CLIENTS_SYNC_EVENT,
  createClient,
  deleteClient,
  getClients,
  updateClient,
} from '../../services/clientsService';
import type { Client, ClientPayload } from '../../types/clients';
import { AddDebtModal } from './AddDebtModal';
import { ClientFormModal } from './ClientFormModal';
import { ClientSearchBar } from './ClientSearchBar';
import { ClientsHeader } from './ClientsHeader';
import { ClientsTable } from './ClientsTable';

export function ClientsPanel() {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Client[]>(getClients);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [debtTarget, setDebtTarget] = useState<Client | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const syncClients = () => setClients(getClients());
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CLIENTS_STORAGE_KEY || e.key === null) {
        syncClients();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(CLIENTS_SYNC_EVENT, syncClients);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(CLIENTS_SYNC_EVENT, syncClients);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [clients, searchQuery]);

  const handleSaveClient = (payload: ClientPayload, id?: string) => {
    if (id) {
      setClients((prev) => updateClient(prev, id, payload));
      setToast(t.clients.toasts.updated);
    } else {
      setClients((prev) => createClient(prev, payload));
      setToast(t.clients.toasts.created);
    }
    setIsAddOpen(false);
    setEditingClient(null);
  };

  const handleAddDebt = (clientId: string, amount: number) => {
    setClients((prev) => addClientDebt(prev, clientId, amount));
    setDebtTarget(null);
    setToast(t.clients.toasts.debtAdded);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setClients((prev) => deleteClient(prev, deleteTarget.id));
    setDeleteTarget(null);
    setToast(t.clients.toasts.deleted);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <ClientsHeader onAddNew={() => setIsAddOpen(true)} />

      <ClientSearchBar value={searchQuery} onChange={setSearchQuery} />

      <ClientsTable
        clients={filteredClients}
        onAddDebt={(client) => setDebtTarget(client)}
        onEdit={(client) => setEditingClient(client)}
        onDelete={(client) => setDeleteTarget(client)}
      />

      {(isAddOpen || editingClient) && (
        <ClientFormModal
          key={editingClient?.id ?? 'new-client'}
          client={editingClient}
          onClose={() => {
            setIsAddOpen(false);
            setEditingClient(null);
          }}
          onSave={handleSaveClient}
        />
      )}

      {debtTarget && (
        <AddDebtModal
          client={debtTarget}
          onClose={() => setDebtTarget(null)}
          onConfirm={handleAddDebt}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {t.clients.deleteConfirm.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t.clients.deleteConfirm.message}
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {deleteTarget.fullName}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.clients.deleteConfirm.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                {t.clients.deleteConfirm.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
