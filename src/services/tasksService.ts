import type { EmployeeRole } from '../types/employees';

export const TASKS_STORAGE_KEY = 'delta_crm_tasks_v1';
export const TASKS_SYNC_EVENT = 'delta-crm-tasks-sync';

export type TaskStatus = 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface TaskDirective {
  id: string;
  title: string;
  description: string;
  assignedToUserId: string;
  assignedToCode: string;
  assignedToName: string;
  assignedToRole: EmployeeRole;
  assignedByUserId: string;
  assignedByName: string;
  penaltyAmount: number;
  rewardAmount: number;
  xpReward: number;
  deadline: string;
  status: TaskStatus;
  createdAt: string;
  submissionNote?: string;
  submissionProof?: string;
  submissionFileName?: string;
  submittedAt?: string;
  reviewedAt?: string;
}

function notifyTasksSync(): void {
  window.dispatchEvent(new Event(TASKS_SYNC_EVENT));
}

export function getTasks(): TaskDirective[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is TaskDirective =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.title === 'string'
    );
  } catch {
    return [];
  }
}

function saveTasks(tasks: TaskDirective[]): void {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    notifyTasksSync();
  } catch {
    // ignore storage errors
  }
}

export function createTaskDirective(
  input: Omit<TaskDirective, 'id' | 'status' | 'createdAt'>
): TaskDirective {
  const newTask: TaskDirective = {
    ...input,
    id: `tsk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  const current = getTasks();
  saveTasks([newTask, ...current]);
  return newTask;
}

export function submitTaskReport(
  taskId: string,
  submissionNote: string,
  submissionProof?: string,
  submissionFileName?: string
): void {
  const current = getTasks();
  const next = current.map((t) =>
    t.id === taskId
      ? {
          ...t,
          status: 'SUBMITTED' as const,
          submissionNote: submissionNote.trim(),
          submissionProof,
          submissionFileName,
          submittedAt: new Date().toISOString(),
        }
      : t
  );
  saveTasks(next);
}

export function reviewTaskDirective(
  taskId: string,
  decision: 'APPROVED' | 'REJECTED'
): void {
  const current = getTasks();
  const next = current.map((t) =>
    t.id === taskId
      ? {
          ...t,
          status: decision,
          reviewedAt: new Date().toISOString(),
        }
      : t
  );
  saveTasks(next);
}

export function deleteTaskDirective(taskId: string): void {
  const current = getTasks();
  saveTasks(current.filter((t) => t.id !== taskId));
}
