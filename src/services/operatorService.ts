export type ServiceCategory = 'Consulting';

export type PaymentMethod = 'Naqd' | 'Karta' | 'Click / Payme' | 'Qarzga';

export interface ServiceRow {
  id: string;
  name: string;
  category: ServiceCategory;
  fee: number;
  price: number;
}

export interface OperatorOrder {
  id: string;
  operatorId: string;
  operatorName: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  services: ServiceRow[];
  totalAmount: number;
  totalFee: number;
  paymentMethod: PaymentMethod;
  sharePercent: number;
  attachmentName?: string;
  createdAt: string;
  status: 'Jarayonda' | 'Tasdiqlandi';
}

export interface OperatorTask {
  id: string;
  title: string;
  clientName: string;
  deadline: string;
  completed: boolean;
}

const ORDERS_STORAGE_KEY = 'delta_crm_operator_orders_v1';
const TASKS_STORAGE_KEY = 'delta_crm_operator_tasks_v1';

const INITIAL_TASKS: OperatorTask[] = [
  {
    id: 'tsk-1',
    title: 'Buyuk Britaniya talaba vizasi hujjatlarini tekshirish',
    clientName: 'Dilshodbek Ergashev',
    deadline: 'Bugun, 17:00',
    completed: false,
  },
  {
    id: 'tsk-2',
    title: 'Koreya universiteti uchun apostil tarjimasini yuborish',
    clientName: 'Malika Rustamova',
    deadline: 'Bugun, 18:00',
    completed: false,
  },
  {
    id: 'tsk-3',
    title: 'Shengen viza anketasini tasdiqlash',
    clientName: 'Boburmirzo Toshmatov',
    deadline: 'Ertaga, 11:00',
    completed: true,
  },
];

export function getOperatorOrders(): OperatorOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOperatorOrder(
  current: OperatorOrder[],
  order: OperatorOrder
): OperatorOrder[] {
  const next = [order, ...current];
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function getOperatorTasks(): OperatorTask[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function toggleOperatorTask(
  current: OperatorTask[],
  taskId: string
): OperatorTask[] {
  const next = current.map((t) =>
    t.id === taskId ? { ...t, completed: !t.completed } : t
  );
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
