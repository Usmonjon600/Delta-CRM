import type { ServiceTypeItem } from '../types/serviceTypes';

export const SERVICE_TYPES_STORAGE_KEY = 'delta_edu_visa_service_types';
export const SERVICE_TYPES_SYNC_EVENT = 'delta-service-types-updated';

export const INITIAL_SERVICE_TYPES: ServiceTypeItem[] = [
  { id: 'srv-1', name: 'Consulting', price: 300_000 },
  { id: 'srv-2', name: 'Kluch (Jismoniy)', price: 1_200_000 },
  { id: 'srv-3', name: 'Kluch (Yuridik)', price: 2_500_000 },
  { id: 'srv-4', name: 'MyGov xizmatlari (Aralash)', price: 150_000 },
  { id: 'srv-5', name: 'Qayta jihoz (Aralash)', price: 450_000 },
  { id: 'srv-6', name: 'Ytt ochish', price: 600_000 },
  { id: 'srv-7', name: 'Viza konsultatsiyasi', price: 800_000 },
  { id: 'srv-8', name: 'Universitetga hujjat topshirish', price: 3_500_000 },
];

const REQUIRED_DEFAULT_SERVICES: ServiceTypeItem[] = [
  { id: 'srv-4', name: 'MyGov xizmatlari (Aralash)', price: 150_000 },
  { id: 'srv-5', name: 'Qayta jihoz (Aralash)', price: 450_000 },
  { id: 'srv-6', name: 'Ytt ochish', price: 600_000 },
];

function persistServiceTypes(items: ServiceTypeItem[]): void {
  try {
    localStorage.setItem(SERVICE_TYPES_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(SERVICE_TYPES_SYNC_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function getServiceTypes(): ServiceTypeItem[] {
  try {
    const raw = localStorage.getItem(SERVICE_TYPES_STORAGE_KEY);
    if (raw === null) return INITIAL_SERVICE_TYPES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_SERVICE_TYPES;

    const valid = parsed.filter(
      (item): item is ServiceTypeItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string'
    );

    const existingNames = new Set(valid.map((v) => v.name.trim().toLowerCase()));
    const missing = REQUIRED_DEFAULT_SERVICES.filter(
      (req) => !existingNames.has(req.name.trim().toLowerCase())
    );

    if (missing.length > 0) {
      const merged = [...valid, ...missing];
      persistServiceTypes(merged);
      return merged;
    }

    return valid;
  } catch {
    return INITIAL_SERVICE_TYPES;
  }
}

export function createServiceType(
  current: ServiceTypeItem[],
  name: string,
  price: number
): ServiceTypeItem[] {
  const newItem: ServiceTypeItem = {
    id: `srv-${Date.now()}`,
    name: name.trim(),
    price: Math.max(0, Number(price) || 0),
  };
  const next = [newItem, ...current];
  persistServiceTypes(next);
  return next;
}

export function updateServiceType(
  current: ServiceTypeItem[],
  id: string,
  name: string,
  price: number
): ServiceTypeItem[] {
  const next = current.map((item) =>
    item.id === id
      ? {
          ...item,
          name: name.trim(),
          price: Math.max(0, Number(price) || 0),
        }
      : item
  );
  persistServiceTypes(next);
  return next;
}

export function deleteServiceType(
  current: ServiceTypeItem[],
  id: string
): ServiceTypeItem[] {
  const next = current.filter((item) => item.id !== id);
  persistServiceTypes(next);
  return next;
}
