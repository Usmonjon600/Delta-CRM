export type ShiftStatus = 'idle' | 'running' | 'paused';

export interface OperatorShiftState {
  status: ShiftStatus;
  accumulatedSeconds: number;
  lastResumedAt: number | null;
  pauseReason?: string;
  pauseDurationMinutes?: number;
  breakStartedAt?: number | null;
  pauseEndsAt?: number | null;
}

const DEFAULT_SHIFT: OperatorShiftState = {
  status: 'idle',
  accumulatedSeconds: 0,
  lastResumedAt: null,
  pauseReason: undefined,
  pauseDurationMinutes: undefined,
  breakStartedAt: null,
  pauseEndsAt: null,
};

function getStorageKey(userId: string): string {
  return `delta_crm_operator_shift_${userId}`;
}

export function loadShiftState(userId: string): OperatorShiftState {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return DEFAULT_SHIFT;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      (parsed.status === 'idle' ||
        parsed.status === 'running' ||
        parsed.status === 'paused')
    ) {
      return {
        status: parsed.status,
        accumulatedSeconds: Number(parsed.accumulatedSeconds) || 0,
        lastResumedAt:
          typeof parsed.lastResumedAt === 'number' ? parsed.lastResumedAt : null,
        pauseReason:
          typeof parsed.pauseReason === 'string' ? parsed.pauseReason : undefined,
        pauseDurationMinutes:
          typeof parsed.pauseDurationMinutes === 'number'
            ? parsed.pauseDurationMinutes
            : undefined,
        breakStartedAt:
          typeof parsed.breakStartedAt === 'number'
            ? parsed.breakStartedAt
            : null,
        pauseEndsAt:
          typeof parsed.pauseEndsAt === 'number' ? parsed.pauseEndsAt : null,
      };
    }
    return DEFAULT_SHIFT;
  } catch {
    return DEFAULT_SHIFT;
  }
}

export function saveShiftState(
  userId: string,
  state: OperatorShiftState
): void {
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getElapsedSeconds(
  shift: OperatorShiftState,
  nowMs: number = Date.now()
): number {
  if (shift.status === 'idle') return 0;
  if (shift.status === 'paused' || shift.lastResumedAt === null) {
    return Math.max(0, Math.floor(shift.accumulatedSeconds));
  }
  const deltaSec = Math.max(0, Math.floor((nowMs - shift.lastResumedAt) / 1000));
  return Math.max(0, Math.floor(shift.accumulatedSeconds + deltaSec));
}

export function getPauseRemainingSeconds(
  shift: OperatorShiftState,
  nowMs: number = Date.now()
): number {
  if (shift.status !== 'paused' || !shift.pauseEndsAt) return 0;
  return Math.max(0, Math.ceil((shift.pauseEndsAt - nowMs) / 1000));
}

export function formatDurationHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

export function formatDurationMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatBreakDurationUz(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours > 0 && mins > 0) return `${hours} soat ${mins} daqiqa`;
  if (hours > 0) return `${hours} soat`;
  return `${mins} daqiqa`;
}

export function formatActualBreakDurationUz(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe < 60) {
    return `${safe} soniya`;
  }
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} soat`);
  if (mins > 0) parts.push(`${mins} daqiqa`);
  if (secs > 0) parts.push(`${secs} soniya`);
  return parts.join(' ');
}
