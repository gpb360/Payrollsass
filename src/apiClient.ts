import type { PayRunInput, PayRunResult } from './payroll';

export type AppSession = {
  userId: string;
  email: string;
  role: 'admin' | 'employee' | 'support_superadmin';
  companyId: string | null;
  employeeId?: string | null;
  impersonatingUserId?: string | null;
  impersonationReason?: string | null;
  readOnly: boolean;
};

const LOCAL_SESSION_KEY = 'payroll-reality:local-session';
const localDemoSessions: Record<string, AppSession> = {
  'admin@payrollreality.test': { userId: 'local-admin', email: 'admin@payrollreality.test', role: 'admin', companyId: 'local-company', readOnly: false },
  'anderson@payrollreality.test': { userId: 'local-employee', email: 'anderson@payrollreality.test', role: 'employee', companyId: 'local-company', employeeId: '1', readOnly: true },
  'support@payrollreality.test': { userId: 'local-support', email: 'support@payrollreality.test', role: 'support_superadmin', companyId: 'local-company', readOnly: true },
};
const useLocalApi = import.meta.env.DEV;

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { credentials: 'include', headers: { 'content-type': 'application/json', ...init?.headers }, ...init });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? response.statusText);
  return data;
}

export const hasApiAuth = Boolean(import.meta.env.VITE_ENABLE_API_AUTH);

export function getSession() {
  if (useLocalApi) return Promise.resolve({ session: readLocalSession() });
  return api<{ session: AppSession | null }>('/api/session');
}

export function login(email: string, password: string) {
  if (useLocalApi) {
    const session = password === 'demo-password' ? localDemoSessions[email.toLowerCase()] : null;
    if (!session) return Promise.reject(new Error('Use a demo account and demo-password locally.'));
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
    return Promise.resolve({ session });
  }
  return api<{ session: AppSession }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export function logout() {
  if (useLocalApi) {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    return Promise.resolve({ ok: true as const });
  }
  return api<{ ok: true }>('/api/auth/logout', { method: 'POST', body: '{}' });
}

export function loadWorkbookPayRunApi(fallback: PayRunInput) {
  if (useLocalApi) return Promise.resolve({ input: fallback });
  return api<{ input: PayRunInput | null }>('/api/payroll/current', { method: 'POST', body: JSON.stringify({ fallback }) });
}

export function saveWorkbookPayRunApi(input: PayRunInput, result: PayRunResult) {
  if (useLocalApi) return Promise.resolve({ ok: true as const });
  return api<{ ok: true }>('/api/payroll/save-draft', { method: 'POST', body: JSON.stringify({ input, result }) });
}

export function processWorkbookPayRunApi(input: PayRunInput, result: PayRunResult) {
  if (useLocalApi) return Promise.resolve({ ok: true as const });
  return api<{ ok: true }>('/api/payroll/process', { method: 'POST', body: JSON.stringify({ input, result }) });
}

export function impersonate(userId: string, reason: string) {
  return api<{ session: AppSession }>('/api/support/impersonate', { method: 'POST', body: JSON.stringify({ userId, reason }) });
}

export function stopImpersonating() {
  return api<{ session: AppSession }>('/api/support/stop-impersonating', { method: 'POST', body: '{}' });
}

function readLocalSession() {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) as AppSession : null;
  } catch {
    return null;
  }
}
