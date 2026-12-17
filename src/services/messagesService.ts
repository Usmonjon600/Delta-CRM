import type { EmployeeRole } from '../types/employees';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: EmployeeRole;
  text: string;
  imageUrl?: string;
  time: string;
  edited?: boolean;
  breakReason?: string;
  breakDuration?: string;
  breakMinutes?: number;
}

export const MESSAGES_STORAGE_KEY = 'delta_edu_visa_messages';
export const MESSAGES_SYNC_EVENT = 'delta-messages-updated';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'emp-1',
    senderName: 'Azizbek Karimov',
    senderRole: 'ADMIN',
    text: 'Bugungi Buyuk Britaniya viza hujjatlarini soat 17:00 gacha tasdiqlashga tayyorlang.',
    time: '10:15',
  },
  {
    id: 'msg-2',
    senderId: 'emp-4',
    senderName: 'Nilufar Alimova',
    senderRole: 'CASHIER',
    text: 'Dilshodbek Ergashev to‘lovi kassa orqali tasdiqlandi.',
    time: '11:40',
  },
];

function persistMessages(next: ChatMessage[]): void {
  try {
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(MESSAGES_SYNC_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function getMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (raw === null) return INITIAL_MESSAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_MESSAGES;
  } catch {
    return INITIAL_MESSAGES;
  }
}

export function appendMessage(
  sender: { id: string; fullName: string; role: EmployeeRole },
  text: string,
  meta?: {
    imageUrl?: string;
    breakReason?: string;
    breakDuration?: string;
    breakMinutes?: number;
  }
): ChatMessage[] {
  const current = getMessages();
  const newMsg: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderId: sender.id,
    senderName: sender.fullName,
    senderRole: sender.role,
    text: text.trim(),
    time: new Date().toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    ...(meta ?? {}),
  };

  const next = [...current, newMsg];
  persistMessages(next);
  return next;
}

export function updateMessage(
  messageId: string,
  senderId: string,
  newText: string
): ChatMessage[] {
  const trimmed = newText.trim();
  const current = getMessages();
  if (!trimmed) return current;

  const next = current.map((msg) =>
    msg.id === messageId && msg.senderId === senderId
      ? { ...msg, text: trimmed, edited: true }
      : msg
  );
  persistMessages(next);
  return next;
}

export function deleteMessage(
  messageId: string,
  actor: { id: string; role: EmployeeRole }
): ChatMessage[] {
  const current = getMessages();
  const next = current.filter((msg) => {
    if (msg.id !== messageId) return true;
    const canDelete = msg.senderId === actor.id || actor.role === 'ADMIN';
    return !canDelete;
  });
  persistMessages(next);
  return next;
}
