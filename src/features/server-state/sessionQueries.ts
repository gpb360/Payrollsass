import { useMutation, useQuery } from '@tanstack/react-query';
import { getSession, hasApiAuth, login, logout } from '@/apiClient';
import { queryClient } from './queryClient';
import { queryKeys } from './keys';

export function useSessionQuery() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: getSession,
    enabled: hasApiAuth,
  });
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => login(email, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.session });
    },
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.session, { session: null });
      queryClient.invalidateQueries({ queryKey: ['payroll'] });
    },
  });
}
