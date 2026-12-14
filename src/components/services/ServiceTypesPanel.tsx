import { useEffect, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  createServiceType,
  deleteServiceType,
  getServiceTypes,
  updateServiceType,
} from '../../services/serviceTypesService';
import type { ServiceTypeItem } from '../../types/serviceTypes';
import { formatCurrency } from '../../utils/formatters';

export function ServiceTypesPanel() {
  const { t } = useLanguage();
  const [items, setItems] = useState<ServiceTypeItem[]>(getServiceTypes);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceTypeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceTypeItem | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openAddModal = () => {
    setEditingItem(null);
    setNameInput('');
    setPriceInput('');
    setFormError(null);
    setIsAddOpen(true);
  };

  const openEditModal = (item: ServiceTypeItem) => {
    setIsAddOpen(false);
    setEditingItem(item);
    setNameInput(item.name);
    setPriceInput(String(item.price));
    setFormError(null);
  };

  const closeFormModal = () => {
    setIsAddOpen(false);
    setEditingItem(null);
    setFormError(null);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = nameInput.trim();
    const numericPrice = Number(priceInput);

    if (!trimmedName || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setFormError(t.serviceTypes.form.validationError);
      return;
    }

    if (editingItem) {
      setItems((prev) =>
        updateServiceType(prev, editingItem.id, trimmedName, numericPrice)
      );
      setToast(t.serviceTypes.toasts.updated);
    } else {
      setItems((prev) => createServiceType(prev, trimmedName, numericPrice));
      setToast(t.serviceTypes.toasts.created);
    }

    closeFormModal();
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setItems((prev) => deleteServiceType(prev, deleteTarget.id));
    setDeleteTarget(null);
    setToast(t.serviceTypes.toasts.deleted);
  };

  const isModalOpen = isAddOpen || editingItem !== null;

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
            className="ml-1 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top Row with + Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {t.serviceTypes.heading}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {t.serviceTypes.description}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          {t.serviceTypes.addBtn}
        </button>
      </div>

      {/* Service Types Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/90 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <th className="px-6 py-3.5">#</th>
              <th className="px-4 py-3.5">{t.serviceTypes.columns.name}</th>
              <th className="px-4 py-3.5 text-right">
                {t.serviceTypes.columns.price}
              </th>
              <th className="px-6 py-3.5 text-right">
                {t.serviceTypes.columns.actions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  {t.serviceTypes.emptyState}
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-emerald-50/20"
                >
                  <td className="w-12 px-6 py-4 text-xs font-semibold text-slate-400 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-4 font-semibold text-slate-900">
                    {item.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-emerald-600 tabular-nums">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        title={t.serviceTypes.actions.edit}
                        aria-label={t.serviceTypes.actions.edit}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{t.serviceTypes.actions.edit}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        title={t.serviceTypes.actions.delete}
                        aria-label={t.serviceTypes.actions.delete}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.serviceTypes.actions.delete}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-emerald-500 px-6 py-4">
              <h3 className="text-base font-bold tracking-wide text-emerald-700 uppercase">
                {editingItem
                  ? t.serviceTypes.form.editTitle
                  : t.serviceTypes.form.addTitle}
              </h3>
              <button
                type="button"
                onClick={closeFormModal}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form noValidate onSubmit={handleSaveForm} className="space-y-4 p-6">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.serviceTypes.form.nameLabel}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={t.serviceTypes.form.namePlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.serviceTypes.form.priceLabel}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={0}
                    step="any"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="1500000"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pr-14 pl-3.5 text-sm font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    so‘m
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  {t.serviceTypes.form.cancel}
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-xs hover:bg-emerald-700"
                >
                  {t.serviceTypes.form.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {t.serviceTypes.deleteConfirm.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {t.serviceTypes.deleteConfirm.message}
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {deleteTarget.name}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.serviceTypes.deleteConfirm.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                {t.serviceTypes.deleteConfirm.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
