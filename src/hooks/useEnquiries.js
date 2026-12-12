import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

export function useMyEnquiries({ page, status }) {
  return useQuery({
    queryKey: ['enquiries', 'mine', { page, status }],
    queryFn: () => api('/enquiries/mine', { query: { page, status } }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateEnquiry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enquiry) => (await api('/enquiries', { method: 'POST', body: enquiry })).data.enquiry,
    // The cached "my enquiries" list is now out of date: mark it stale so it
    // re-fetches the next time it is shown.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['enquiries'] }),
  });
}
