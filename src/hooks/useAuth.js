import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { api } from '../services/api.js';

// Who is logged in?
//
// The login cookie is httpOnly, so JavaScript cannot look inside it. Instead
// we ask the API (GET /auth/me) and keep the answer in React Query's cache under
// the key ['auth', 'me']. Every component that calls useAuth() reads that same
// cache entry, so the cache IS our global "current user" state: no Context or
// Redux needed. Logging in or out just replaces that one entry.

export const ME_KEY = ['auth', 'me'];

async function fetchMe() {
  try {
    const { data } = await api('/auth/me');
    return data; // { user, permissions }
  } catch (err) {
    if (err.status === 401) return null; // not logged in: a normal answer, not an error
    throw err;
  }
}

export function useAuth() {
  const { data, isPending } = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: 5 * 60 * 1000, // re-check at most every 5 minutes
    retry: false,
  });
  const permissions = data?.permissions ?? [];
  return {
    user: data?.user ?? null,
    isLoading: isPending,
    can: (permission) => permissions.includes(permission),
  };
}

// Data that belongs to one user (favourites, enquiries) must not survive a
// change of user, so login/logout clear the whole cache before storing the new identity.
function useSetIdentity() {
  const queryClient = useQueryClient();
  return (identity) => {
    // removeQueries(), not clear(): clear() would also drop the running login
    // mutation, and the form's own onSuccess (the redirect) might never run.
    queryClient.removeQueries();
    queryClient.setQueryData(ME_KEY, identity);
  };
}

export function useLogin() {
  const setIdentity = useSetIdentity();
  return useMutation({
    mutationFn: (credentials) => api('/auth/login', { method: 'POST', body: credentials }),
    onSuccess: ({ data }) => setIdentity(data),
  });
}

export function useRegister() {
  const setIdentity = useSetIdentity();
  return useMutation({
    mutationFn: (details) => api('/auth/register', { method: 'POST', body: details }),
    onSuccess: ({ data }) => setIdentity(data),
  });
}

export function useLogout() {
  const setIdentity = useSetIdentity();
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSuccess: () => setIdentity(null),
  });
}

// Password reset. Neither call logs anyone in, so the identity cache is left alone
// except after a successful reset: the server ends every session, this one included.
export function useForgotPassword() {
  return useMutation({
    mutationFn: ({ email }) => api('/auth/forgot-password', { method: 'POST', body: { email } }),
  });
}

export function useResetPassword() {
  const setIdentity = useSetIdentity();
  return useMutation({
    mutationFn: ({ token, password }) => api('/auth/reset-password', { method: 'POST', body: { token, password } }),
    onSuccess: () => setIdentity(null),
  });
}

// Account closure (FR-036). The summary says what closing would affect; it is
// only fetched once the person opens the "Close account" form.
export function useClosureSummary(enabled) {
  return useQuery({
    queryKey: ['account', 'closure'],
    queryFn: async () => (await api('/users/me/closure')).data.summary,
    enabled,
    staleTime: 0, // always fresh: the person is about to make a final decision
  });
}

// On success the server has ended the session. We go to the goodbye page
// FIRST and only then forget the user: in the other order, the page they are
// on (which needs a login) would redirect to /login before we could leave.
export function useCloseAccount() {
  const setIdentity = useSetIdentity();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (body) => api('/users/me/close', { method: 'POST', body }),
    onSuccess: () => {
      navigate('/account-closed', { replace: true });
      setIdentity(null);
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes) => api('/users/me', { method: 'PATCH', body: changes }),
    // Update the cached user in place; permissions don't change.
    onSuccess: ({ data }) => queryClient.setQueryData(ME_KEY, (old) => ({ ...old, user: data.user })),
  });
}
