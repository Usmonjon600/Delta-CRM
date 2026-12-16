import type { Client, ClientPayload } from '../types/clients';

export const CLIENTS_STORAGE_KEY = 'delta_crm_clients_v1';
export const CLIENTS_SYNC_EVENT = 'delta-clients-updated';

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    fullName: 'Dilshodbek Ergashev',
    phone: '+998 90 412 88 10',
    address: 'Toshkent sh., Chilonzor tumani',
    balance: 2_500_000,
    debt: 0,
    contractsCount: 2,
    createdAt: '2026-12-01',
  },
  {
    id: 'cli-2',
    fullName: 'Malika Rustamova',
    phone: '+998 91 735 19 44',
    address: 'Samarqand sh., Mirzo Ulug‘bek ko‘ch.',
    balance: 0,
    debt: 1_800_000,
    contractsCount: 1,
    createdAt: '2026-12-03',
  },
  {
    id: 'cli-3',
    fullName: 'Boburmirzo Toshmatov',
    phone: '+998 93 520 33 71',
    address: 'Farg‘ona sh., Al-Farg‘oniy 42',
    balance: 5_200_000,
    debt: 0,
    contractsCount: 3,
    createdAt: '2026-12-05',
  },
  {
    id: 'cli-4',
    fullName: 'Sevara Xolmatova',
    phone: '+998 97 110 64 25',
    address: 'Toshkent sh., Yunusobod 11-kvartal',
    balance: 0,
    debt: 950_000,
    contractsCount: 1,
    createdAt: '2026-12-08',
  },
  {
    id: 'cli-5',
    fullName: 'Otabek Normurodov',
    phone: '+998 99 845 09 12',
    address: 'Buxoro sh., I. Mo‘minov ko‘ch.',
    balance: 1_200_000,
    debt: 0,
    contractsCount: 15,
    createdAt: '2026-12-10',
  },
  {
    id: 'cli-6',
    fullName: 'Shahnoza Ismoilova',
    phone: '+998 94 602 77 38',
    address: 'Namangan sh., Navoiy shoh ko‘ch.',
    balance: 0,
    debt: 0,
    contractsCount: 1,
    createdAt: '2026-12-12',
  },
];

function saveClients(clients: Client[]): void {
  try {
    localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients));
    window.dispatchEvent(new Event(CLIENTS_SYNC_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function getClients(): Client[] {
  try {
    const raw = localStorage.getItem(CLIENTS_STORAGE_KEY);
    if (!raw) return INITIAL_CLIENTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_CLIENTS;
    return parsed.filter(
      (item) => item && typeof item === 'object' && typeof item.id === 'string'
    );
  } catch {
    return INITIAL_CLIENTS;
  }
}

export function createClient(current: Client[], payload: ClientPayload): Client[] {
  const newClient: Client = {
    id: `cli-${Date.now()}`,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    address: payload.address.trim() || '—',
    balance: Math.max(0, payload.balance),
    debt: Math.max(0, payload.debt),
    contractsCount: Math.max(0, payload.contractsCount),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const next = [newClient, ...current];
  saveClients(next);
  return next;
}

export function updateClient(
  current: Client[],
  id: string,
  payload: ClientPayload
): Client[] {
  const next = current.map((client) =>
    client.id === id
      ? {
          ...client,
          fullName: payload.fullName.trim(),
          phone: payload.phone.trim(),
          address: payload.address.trim() || '—',
          balance: Math.max(0, payload.balance),
          debt: Math.max(0, payload.debt),
          contractsCount: Math.max(0, payload.contractsCount),
        }
      : client
  );
  saveClients(next);
  return next;
}

export function addClientDebt(
  current: Client[],
  id: string,
  amount: number
): Client[] {
  const safeAmount = Math.max(0, amount);
  const next = current.map((client) =>
    client.id === id
      ? { ...client, debt: client.debt + safeAmount }
      : client
  );
  saveClients(next);
  return next;
}

export function deleteClient(current: Client[], id: string): Client[] {
  const next = current.filter((client) => client.id !== id);
  saveClients(next);
  return next;
}

export function formatUzs(amount: number): string {
  const formatted = Math.round(Math.abs(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${amount < 0 ? '-' : ''}${formatted} UZS`;
}
