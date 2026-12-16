import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Paperclip,
  Plus,
  Search,
  Send,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { AuthUser } from '../../services/authService';
import {
  addClientDebt,
  CLIENTS_STORAGE_KEY,
  CLIENTS_SYNC_EVENT,
  createClient,
  formatUzs,
  getClients,
} from '../../services/clientsService';
import {
  EMPLOYEES_STORAGE_KEY,
  EMPLOYEES_SYNC_EVENT,
  getEmployeeById,
} from '../../services/employeesService';
import {
  getOperatorOrders,
  saveOperatorOrder,
  type OperatorOrder,
  type PaymentMethod,
  type ServiceRow,
} from '../../services/operatorService';
import {
  getServiceTypes,
  SERVICE_TYPES_STORAGE_KEY,
  SERVICE_TYPES_SYNC_EVENT,
} from '../../services/serviceTypesService';
import type { Client } from '../../types/clients';
import type { ServiceTypeItem } from '../../types/serviceTypes';

interface OperatorWorkspaceProps {
  currentUser: AuthUser;
}

const SERVICE_NAME_OPTIONS = ['Davlat xizmatlari', 'Boshqa xizmatlar'] as const;

const PAYMENT_METHODS: PaymentMethod[] = ['Naqd', 'Qarzga'];

function isMixedServiceType(category: string): boolean {
  return /\(Aralash\)/i.test(category);
}

function createEmptyRow(defaultType?: ServiceTypeItem): ServiceRow {
  return {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: SERVICE_NAME_OPTIONS[0],
    category: defaultType?.name ?? 'Consulting',
    mixedDetails: '',
    fee: defaultType?.price ?? 0,
    price: 0,
  };
}

export function OperatorWorkspace({ currentUser }: OperatorWorkspaceProps) {
  const [clients, setClients] = useState<Client[]>(getClients);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [serviceTypes, setServiceTypes] = useState<ServiceTypeItem[]>(getServiceTypes);
  const [rows, setRows] = useState<ServiceRow[]>(() => [
    createEmptyRow(getServiceTypes()[0]),
  ]);
  const [liveEmployee, setLiveEmployee] = useState(() =>
    getEmployeeById(currentUser.id)
  );
  const isPercentSalary =
    (liveEmployee?.salaryType ?? currentUser.salaryType) === 'percent';
  const adminSharePercent = isPercentSalary
    ? (liveEmployee?.salaryValue ?? currentUser.salaryValue ?? 0)
    : 0;

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Naqd');
  const [attachmentName, setAttachmentName] = useState<string | undefined>();

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    const syncEmployee = () => {
      setLiveEmployee(getEmployeeById(currentUser.id));
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === EMPLOYEES_STORAGE_KEY || e.key === null) {
        syncEmployee();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(EMPLOYEES_SYNC_EVENT, syncEmployee);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(EMPLOYEES_SYNC_EVENT, syncEmployee);
    };
  }, [currentUser.id]);

  useEffect(() => {
    const syncServiceTypes = () => {
      setServiceTypes(getServiceTypes());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === SERVICE_TYPES_STORAGE_KEY || e.key === null) {
        syncServiceTypes();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SERVICE_TYPES_SYNC_EVENT, syncServiceTypes);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SERVICE_TYPES_SYNC_EVENT, syncServiceTypes);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const matchingClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return clients
      .filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [clients, searchQuery]);

  const totalAmount = useMemo(
    () => rows.reduce((sum, r) => sum + (Number(r.price) || 0), 0),
    [rows]
  );

  const handleSelectClient = (client: Client) => {
    setSelectedClientId(client.id);
    setFullName(client.fullName);
    setPhone(client.phone);
    setAddress(client.address);
    setSearchQuery('');
    setDropdownOpen(false);
    setError(null);
  };

  const handleRowChange = (
    rowId: string,
    patch: Partial<ServiceRow>
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, createEmptyRow(serviceTypes[0])]);
  };

  const handleRemoveRow = (rowId: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== rowId) : prev));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim()) {
      setError('Mijozning To‘liq ismi va Telefon raqami kiritilishi shart.');
      return;
    }

    const validRows = rows.filter((r) => r.name.trim() && r.price > 0);
    if (validRows.length === 0) {
      setError('Kamida bitta xizmat nomi va narxini kiriting.');
      return;
    }

    // Enforce authoritative Admin values on submit (anti-tamper)
    const authoritativeServices = getServiceTypes();
    const authoritativeEmployee = getEmployeeById(currentUser.id);
    const enforcedRows = validRows.map((r) => {
      if (isMixedServiceType(r.category)) {
        return {
          ...r,
          mixedDetails: r.mixedDetails?.trim() || undefined,
          fee: Math.max(0, Number(r.fee) || 0),
        };
      }
      const matchedService = authoritativeServices.find(
        (s) => s.name === r.category
      );
      return {
        ...r,
        mixedDetails: undefined,
        fee: matchedService ? matchedService.price : 0,
      };
    });
    const enforcedTotalFee = enforcedRows.reduce((sum, r) => sum + r.fee, 0);
    const enforcedSharePercent =
      authoritativeEmployee?.salaryType === 'percent'
        ? Math.max(0, Math.min(100, authoritativeEmployee.salaryValue))
        : 0;

    // Sync client to shared Mijozlar Bazasi if new or Qarzga
    let updatedClients = getClients();
    let targetId = selectedClientId;

    if (!targetId) {
      const existingByPhone = updatedClients.find(
        (c) => c.phone.trim() === phone.trim()
      );
      if (existingByPhone) {
        targetId = existingByPhone.id;
      } else {
        updatedClients = createClient(updatedClients, {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          balance: paymentMethod === 'Qarzga' ? 0 : totalAmount,
          debt: paymentMethod === 'Qarzga' ? totalAmount : 0,
          contractsCount: 1,
        });
        targetId = updatedClients[0]?.id ?? null;
      }
    } else if (paymentMethod === 'Qarzga') {
      updatedClients = addClientDebt(updatedClients, targetId, totalAmount);
    }
    setClients(updatedClients);

    const operatorShareAmount = Math.round(
      (totalAmount * enforcedSharePercent) / 100
    );
    const profitAmount = Math.max(0, totalAmount - enforcedTotalFee);
    const now = new Date();

    const newOrder: OperatorOrder = {
      id: `ord-${Date.now()}`,
      orderCode: `ORD-${String(Date.now()).slice(-4)}`,
      operatorId: currentUser.id,
      operatorName: currentUser.fullName,
      clientName: fullName.trim(),
      clientPhone: phone.trim(),
      clientAddress: address.trim() || '—',
      services: enforcedRows,
      totalAmount,
      totalFee: enforcedTotalFee,
      sharePercent: enforcedSharePercent,
      operatorShareAmount,
      profitAmount,
      paymentMethod,
      attachmentName,
      createdDate: now.toISOString().slice(0, 10),
      createdAt: now.toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      approvalStatus: 'PENDING',
    };

    saveOperatorOrder(getOperatorOrders(), newOrder);
    setToast('Buyurtma Kassir tasdig‘iga yuborildi (Kutilmoqda).');

    // Reset form
    setSelectedClientId(null);
    setFullName('');
    setPhone('');
    setAddress('');
    setRows([createEmptyRow(serviceTypes[0])]);
    setAttachmentName(undefined);
  };

  return (
    <div className="mx-auto max-w-5xl">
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

      {/* Service / Order Creation */}
      <form
        noValidate
        onSubmit={handleSubmitOrder}
        className="space-y-5"
      >
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {/* 1. Mijoz identifikatsiyasi */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-emerald-600" />
              <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
                Mijoz identifikatsiyasi
              </h2>
            </div>

            {/* Qidirish... with Live Dropdown */}
            <div ref={searchBoxRef} className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Qidirish..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15"
              />

              {dropdownOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 left-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {matchingClients.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-slate-500">
                      Bazada mos mijoz topilmadi — qo‘lda kiriting.
                    </p>
                  ) : (
                    matchingClients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => handleSelectClient(client)}
                        className="flex w-full cursor-pointer flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-emerald-50"
                      >
                        <span className="text-xs font-bold text-slate-900">
                          {client.fullName}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-700">
                          {client.phone}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                To'liq Ism <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setSelectedClientId(null);
                }}
                placeholder="Ism / Sharif"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Telefon raqam <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setSelectedClientId(null);
                }}
                placeholder="+998 90 123 45 67"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Manzil
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shahar / Tuman"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
              />
            </div>
          </div>
        </section>

        {/* 2. Xizmatlar ro'yxati (Service Matrix) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-bold tracking-wide text-slate-900 uppercase">
              Xizmatlar ro‘yxati
            </h2>

            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 transition-colors hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              + QATOR QO'SHISH
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {rows.map((row) => {
              const isMixed = isMixedServiceType(row.category);
              return (
              <div
                key={row.id}
                className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-12 sm:items-end"
              >
                <div className={isMixed ? 'sm:col-span-3' : 'sm:col-span-4'}>
                  <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                    Xizmat
                  </label>
                  <select
                    value={row.name}
                    onChange={(e) =>
                      handleRowChange(row.id, { name: e.target.value })
                    }
                    className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                  >
                    {SERVICE_NAME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={isMixed ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                    Xizmat turi
                  </label>
                  <select
                    value={row.category}
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      const matched = serviceTypes.find(
                        (s) => s.name === selectedName
                      );
                      handleRowChange(row.id, {
                        category: selectedName,
                        mixedDetails: isMixedServiceType(selectedName)
                          ? row.mixedDetails ?? ''
                          : '',
                        fee: matched ? matched.price : row.fee,
                      });
                    }}
                    className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
                  >
                    {serviceTypes.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>

                {isMixed && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[10px] font-semibold text-emerald-700 uppercase">
                      Tafsilot / Izoh
                    </label>
                    <input
                      type="text"
                      value={row.mixedDetails ?? ''}
                      onChange={(e) =>
                        handleRowChange(row.id, { mixedDetails: e.target.value })
                      }
                      placeholder="Izoh yozing..."
                      className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-2 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-slate-500 uppercase">
                    <span>Boji / Xarajat</span>
                    {!isMixed && <Lock className="h-3 w-3 text-slate-400" />}
                  </label>
                  {isMixed ? (
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.fee || ''}
                      onChange={(e) =>
                        handleRowChange(row.id, {
                          fee: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="0"
                      className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                    />
                  ) : (
                    <input
                      type="number"
                      readOnly
                      disabled
                      tabIndex={-1}
                      value={row.fee}
                      onWheel={(e) => e.currentTarget.blur()}
                      onKeyDown={(e) => e.preventDefault()}
                      className="w-full cursor-not-allowed select-none rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-2 text-xs font-semibold text-slate-600 tabular-nums outline-none"
                    />
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[10px] font-semibold text-slate-500 uppercase">
                    Narxi
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={row.price || ''}
                    onChange={(e) =>
                      handleRowChange(row.id, {
                        price: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    disabled={rows.length === 1}
                    onClick={() => handleRemoveRow(row.id)}
                    title="Qatorni o‘chirish"
                    className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              );
            })}
          </div>

          {/* Total, Payment Method, Share %, Attachment */}
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50/70 px-4 py-3 ring-1 ring-emerald-200/70">
              <span className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                JAMI QIYMAT:
              </span>
              <span className="text-lg font-extrabold text-emerald-700 tabular-nums">
                {formatUzs(totalAmount)}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-3.5 ${
                isPercentSalary ? 'sm:grid-cols-2' : ''
              }`}
            >
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  To'lov usuli
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500"
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              {isPercentSalary && (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <span>Ulush (%)</span>
                    <Lock className="h-3 w-3 text-slate-400" />
                  </label>
                  <input
                    type="number"
                    readOnly
                    disabled
                    tabIndex={-1}
                    value={adminSharePercent}
                    onWheel={(e) => e.currentTarget.blur()}
                    onKeyDown={(e) => e.preventDefault()}
                    className="w-full cursor-not-allowed select-none rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 tabular-nums outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/40">
                <Paperclip className="h-4 w-4 text-emerald-600" />
                <span>
                  {attachmentName
                    ? attachmentName
                    : 'Hujjat / Fayl biriktirish'}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    setAttachmentName(file?.name);
                  }}
                />
              </label>

              <button
                type="submit"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold tracking-wide text-white uppercase shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99]"
              >
                <Send className="h-3.5 w-3.5" />
                TASDIQLASH / YUBORISH
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
