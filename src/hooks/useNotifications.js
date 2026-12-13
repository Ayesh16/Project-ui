import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';
import { useAuth } from './useAuth.js';

// Notifications are created on the server (a moderator approves a listing, a
// buyer sends an enquiry...). The browser can't be told directly, so it asks:
// the unread count is fetched again every minute ("polling"). Simple and
// reliable; live push (WebSockets) can replace it later if needed.

const COUNT_KEY = ['notifications', 'unread-count'];

export function useUnreadCount() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: COUNT_KEY,
    queryFn: async () => (await api('/notifications/unread-count')).data.count,
    enabled: Boolean(user), // logged-out visitors have no notifications
    refetchInterval: 60 * 1000, // React Query pauses this while the tab is hidden
    staleTime: 30 * 1000,
  });
  return data ?? 0;
}

export function useNotifications({ page, unread }) {
  return useQuery({
    queryKey: ['notifications', 'list', { page, unread }],
    queryFn: () => api('/notifications', { query: { page, unread: unread ? 'true' : undefined } }),
    placeholderData: keepPreviousData,
  });
}

// After reading, refresh both the list and the count on the bell. Every key
// starting with 'notifications' matches, so one call covers them all.
function useRefreshNotifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['notifications'] });
}

export function useMarkRead() {
  const refresh = useRefreshNotifications();
  return useMutation({
    mutationFn: (id) => api(`/notifications/${id}/read`, { method: 'POST' }),
    onSuccess: refresh,
  });
}

export function useMarkAllRead() {
  const refresh = useRefreshNotifications();
  return useMutation({
    mutationFn: () => api('/notifications/read-all', { method: 'POST' }),
    onSuccess: refresh,
  });
}
