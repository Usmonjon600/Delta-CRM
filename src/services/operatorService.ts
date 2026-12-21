export type ServiceCategory = string;

export type PaymentMethod = 'Naqd' | 'Qarzga';

export type OrderApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ServiceRow {
  id: string;
  name: string;
  category: ServiceCategory;
  mixedDetails?: string;
  fee: number;
  price: number;
}

export interface OperatorOrder {
  id: string;
  orderCode: string;
  operatorId: string;
  operatorName: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  services: ServiceRow[];
  totalAmount: number;
  totalFee: number;
  sharePercent: number;
  operatorShareAmount: number;
  profitAmount: number;
  paymentMethod: PaymentMethod;
  attachmentName?: string;
  createdDate: string; // YYYY-MM-DD
  createdAt: string; // HH:MM
  approvedAt?: number;
  cashierId?: string;
  cashierName?: string;
  approvalStatus: OrderApprovalStatus;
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
export const OPERATOR_ORDERS_SYNC_EVENT = 'delta-operator-orders-updated';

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

function persistOrders(next: OperatorOrder[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(OPERATOR_ORDERS_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function getOperatorOrders(): OperatorOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const totalAmount = Number(item.totalAmount) || 0;
      const totalFee = Number(item.totalFee) || 0;
      const sharePercent = Number(item.sharePercent) || 0;
      const operatorShareAmount =
        typeof item.operatorShareAmount === 'number'
          ? item.operatorShareAmount
          : Math.round((totalAmount * sharePercent) / 100);
      const profitAmount = Math.max(0, totalAmount - totalFee);
      return {
        ...item,
        orderCode:
          typeof item.orderCode === 'string'
            ? item.orderCode
            : `ORD-${String(item.id || '').slice(-4)}`,
        operatorShareAmount,
        profitAmount,
        createdDate:
          typeof item.createdDate === 'string'
            ? item.createdDate
            : new Date().toISOString().slice(0, 10),
        approvalStatus:
          item.approvalStatus === 'APPROVED' ||
          item.approvalStatus === 'REJECTED'
            ? item.approvalStatus
            : 'PENDING',
      } as OperatorOrder;
    });
  } catch {
    return [];
  }
}

export function saveOperatorOrder(
  current: OperatorOrder[],
  order: OperatorOrder
): OperatorOrder[] {
  const next = [order, ...current];
  persistOrders(next);
  return next;
}

export function updateOperatorOrderStatus(
  orderId: string,
  approvalStatus: 'APPROVED' | 'REJECTED',
  cashier?: { id: string; fullName: string }
): OperatorOrder[] {
  const current = getOperatorOrders();
  const now = Date.now();
  const next = current.map((ord) =>
    ord.id === orderId
      ? {
          ...ord,
          approvalStatus,
          approvedAt: now,
          ...(cashier
            ? { cashierId: cashier.id, cashierName: cashier.fullName }
            : {}),
        }
      : ord
  );
  persistOrders(next);
  return next;
}

export function updateOperatorOrderDetails(
  orderId: string,
  updates: Partial<
    Pick<
      OperatorOrder,
      | 'clientName'
      | 'clientPhone'
      | 'clientAddress'
      | 'totalAmount'
      | 'paymentMethod'
      | 'approvalStatus'
    >
  >
): OperatorOrder[] {
  const current = getOperatorOrders();
  const next = current.map((ord) => {
    if (ord.id !== orderId) return ord;
    const nextTotal =
      typeof updates.totalAmount === 'number' && Number.isFinite(updates.totalAmount)
        ? Math.max(0, updates.totalAmount)
        : ord.totalAmount;
    const nextProfit = Math.max(0, nextTotal - ord.totalFee);
    const nextShare = Math.round((nextTotal * ord.sharePercent) / 100);
    return {
      ...ord,
      ...updates,
      totalAmount: nextTotal,
      profitAmount: nextProfit,
      operatorShareAmount: nextShare,
    };
  });
  persistOrders(next);
  return next;
}

export function deleteOperatorOrder(orderId: string): OperatorOrder[] {
  const current = getOperatorOrders();
  const next = current.filter((ord) => ord.id !== orderId);
  persistOrders(next);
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
