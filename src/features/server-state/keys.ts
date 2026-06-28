export const queryKeys = {
  session: ['session'] as const,
  currentPayRun: (userId?: string | null) => ['payroll', 'current', userId ?? 'anonymous'] as const,
};
