import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../services/api.js';

// Query keys are arrays that describe the data. React Query caches one result
// per distinct key, so ['properties', 'search', {city: 'Chennai'}] and
// ['properties', 'search', {city: 'Madurai'}] are cached separately, and going
// back to an earlier search shows it instantly from the cache.

export function useSearchProperties(params) {
  return useQuery({
    queryKey: ['properties', 'search', params],
    queryFn: () => api('/properties', { query: params }), // → { data: { properties }, meta }
    // While the next page loads, keep showing the current one instead of a
    // blank spinner, so the layout doesn't jump.
    placeholderData: keepPreviousData,
  });
}

export function useProperty(id) {
  return useQuery({
    queryKey: ['properties', 'detail', id],
    queryFn: async () => (await api(`/properties/${id}`)).data.property,
    retry: (count, err) => err.status >= 500 && count < 2, // a 404 won't fix itself
  });
}

// FR-027: similar listings, only from published ones (the search API returns nothing else).
export function useSimilarProperties(property) {
  return useQuery({
    queryKey: ['properties', 'similar', property?.id],
    queryFn: async () => {
      const { data } = await api('/properties', {
        query: { city: property.location.city, category: property.category, limit: 4 },
      });
      return data.properties.filter((p) => p.id !== property.id).slice(0, 3);
    },
    enabled: Boolean(property?.location?.city), // wait until the property has loaded
  });
}
