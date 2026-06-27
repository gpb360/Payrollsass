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

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { credentials: 'include', headers: { 'content-type': 'application/json', ...init?.headers }, ...init });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? response.statusText);
  return data;
}

export const hasApiAuth = Boolean(import.meta.env.VITE_ENABLE_API_AUTH);

export function getSession() {
  return api<{ session: AppSession | null }>('/api/session');
}

export function login(email: string, password: string) {
  return api<{ session: AppSession }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export function logout() {
  return api<{ ok: true }>('/api/auth/logout', { method: 'POST', body: '{}' });
}

export function loadWorkbookPayRunApi(fallback: PayRunInput) {
  return api<{ input: PayRunInput | null }>('/api/payroll/current', { method: 'POST', body: JSON.stringify({ fallback }) });
}

export function saveWorkbookPayRunApi(input: PayRunInput, result: PayRunResult) {
  return api<{ ok: true }>('/api/payroll/save-draft', { method: 'POST', body: JSON.stringify({ input, result }) });
}

export function processWorkbookPayRunApi(input: PayRunInput, result: PayRunResult) {
  return api<{ ok: true }>('/api/payroll/process', { method: 'POST', body: JSON.stringify({ input, result }) });
}

export function impersonate(userId: string, reason: string) {
  return api<{ session: AppSession }>('/api/support/impersonate', { method: 'POST', body: JSON.stringify({ userId, reason }) });
}

export function stopImpersonating() {
  return api<{ session: AppSession }>('/api/support/stop-impersonating', { method: 'POST', body: '{}' });
}
