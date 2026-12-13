import { useMutation } from '@tanstack/react-query';
import { api } from '../services/api.js';

// Report a listing ({ propertyId }) or the buyer behind an enquiry ({ enquiryId }).
export function useCreateReport() {
  return useMutation({
    mutationFn: async (report) => (await api('/reports', { method: 'POST', body: report })).data.report,
  });
}
