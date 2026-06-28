import { useMutation, useQuery } from '@tanstack/react-query';
import { loadWorkbookPayRunApi, saveWorkbookPayRunApi } from '@/apiClient';
import type { PayRunInput, PayRunResult } from '@/payroll';
import { queryClient } from './queryClient';
import { queryKeys } from './keys';

export function useCurrentPayRunQuery(fallback: PayRunInput, userId?: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.currentPayRun(userId),
    queryFn: () => loadWorkbookPayRunApi(fallback),
    enabled,
  });
}

export function useSavePayRunMutation(userId?: string | null) {
  return useMutation({
    mutationFn: ({ input, result }: { input: PayRunInput; result: PayRunResult }) => saveWorkbookPayRunApi(input, result),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.currentPayRun(userId) });
    },
  });
}
