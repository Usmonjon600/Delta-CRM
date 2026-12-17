import type { Employee, EmployeeRole, SalaryType } from '../types/employees';
import { INITIAL_EMPLOYEES } from './employeesService';

const EMPLOYEES_STORAGE_KEY = 'delta_crm_employees_v1';
const SESSION_STORAGE_KEY = 'delta_crm_session_v1';
const WATCH_STORAGE_KEY = 'delta_crm_watch_target_v1';

export interface AuthUser {
  id: string;
  code: string;
  fullName: string;
  login: string;
  role: EmployeeRole;
  department: Employee['department'];
  salaryType: SalaryType;
  salaryValue: number;
  avatarUrl?: string;
}

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'INVALID_PIN'
  | 'BLOCKED'
  | 'EMPTY_FIELDS';

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; code: AuthErrorCode };

function getStoredEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return INITIAL_EMPLOYEES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_EMPLOYEES;

    const hydrated = parsed
      .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
      .map((item) => {
        const base =
          INITIAL_EMPLOYEES.find((d) => d.id === item.id || d.code === item.code) ??
          INITIAL_EMPLOYEES[0];
        return {
          ...base,
          ...item,
          login: typeof item.login === 'string' && item.login ? item.login : base.login,
          password:
            typeof item.password === 'string' && item.password
              ? item.password
              : base.password,
          pinCode:
            typeof item.pinCode === 'string' && item.pinCode
              ? item.pinCode
              : base.pinCode,
        } as Employee;
      });

    if (hydrated.length === 0) return INITIAL_EMPLOYEES;

    // Ensure at least the default Admin exists if it was previously deleted during testing
    const hasActiveAdmin = hydrated.some(
      (e) => e.role === 'ADMIN' && e.status !== 'BLOCKED'
    );
    if (!hasActiveAdmin) {
      return [INITIAL_EMPLOYEES[0], ...hydrated.filter((e) => e.id !== INITIAL_EMPLOYEES[0].id)];
    }

    return hydrated;
  } catch {
    return INITIAL_EMPLOYEES;
  }
}

function toAuthUser(emp: Employee): AuthUser {
  return {
    id: emp.id,
    code: emp.code,
    fullName: emp.fullName,
    login: emp.login,
    role: emp.role,
    department: emp.department,
    salaryType: emp.salaryType,
    salaryValue: emp.salaryType === 'percent' ? emp.salaryValue : 0,
    avatarUrl: emp.avatarUrl,
  };
}

export function loginWithCredentials(
  login: string,
  password: string
): AuthResult {
  const trimmedLogin = login.trim().toLowerCase();
  const trimmedPassword = password.trim();

  if (!trimmedLogin || !trimmedPassword) {
    return { ok: false, code: 'EMPTY_FIELDS' };
  }

  const employees = getStoredEmployees();
  const matched = employees.find(
    (emp) =>
      typeof emp.login === 'string' &&
      emp.login.trim().toLowerCase() === trimmedLogin &&
      emp.password === trimmedPassword
  );

  if (!matched) {
    return { ok: false, code: 'INVALID_CREDENTIALS' };
  }

  if (matched.status === 'BLOCKED') {
    return { ok: false, code: 'BLOCKED' };
  }

  const user = toAuthUser(matched);
  saveAuthSession(user);
  return { ok: true, user };
}

export function loginWithPin(pinCode: string): AuthResult {
  const trimmedPin = pinCode.trim();
  if (!trimmedPin) {
    return { ok: false, code: 'EMPTY_FIELDS' };
  }

  const employees = getStoredEmployees();
  const matched = employees.find((emp) => emp.pinCode === trimmedPin);

  if (!matched) {
    return { ok: false, code: 'INVALID_PIN' };
  }

  if (matched.status === 'BLOCKED') {
    return { ok: false, code: 'BLOCKED' };
  }

  const user = toAuthUser(matched);
  saveAuthSession(user);
  return { ok: true, user };
}

export function saveAuthSession(user: AuthUser): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function getAuthSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.role !== 'string') {
      return null;
    }
    const latest = getStoredEmployees().find(
      (e) => e.id === parsed.id || (typeof parsed.code === 'string' && e.code === parsed.code)
    );
    if (latest) {
      return toAuthUser(latest);
    }
    return parsed as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(WATCH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function setWatchTarget(emp: Employee): AuthUser {
  const target = toAuthUser(emp);
  try {
    localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(target));
  } catch {
    // ignore storage errors
  }
  return target;
}

export function getWatchTarget(): AuthUser | null {
  try {
    const raw = localStorage.getItem(WATCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.role !== 'string') {
      return null;
    }
    return parsed as AuthUser;
  } catch {
    return null;
  }
}

export function clearWatchTarget(): void {
  try {
    localStorage.removeItem(WATCH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
