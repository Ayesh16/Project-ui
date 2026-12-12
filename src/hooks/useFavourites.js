import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';
import { PERMISSIONS } from '../config/options.js';
import { useAuth } from './useAuth.js';

const IDS_KEY = ['favourites', 'ids'];

// The ids of everything the buyer saved, used to draw filled hearts on cards.
export function useFavouriteIds() {
  const { can } = useAuth();
  const { data } = useQuery({
    queryKey: IDS_KEY,
    queryFn: async () => (await api('/users/me/favourites/ids')).data.propertyIds,
    enabled: can(PERMISSIONS.FAVOURITE_MANAGE), // only buyers have favourites
  });
  return data ?? [];
}

export function useFavourites(page) {
  return useQuery({
    queryKey: ['favourites', 'list', page],
    queryFn: () => api('/users/me/favourites', { query: { page } }),
    placeholderData: keepPreviousData,
  });
}

// Save / unsave with an OPTIMISTIC update: the heart changes the moment it is
// clicked, before the server answers. If the request fails, we put the old
// value back. This makes the UI feel instant on slow mobile connections.
export function useToggleFavourite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ propertyId, saved }) =>
      api(`/properties/${propertyId}/favourite`, { method: saved ? 'DELETE' : 'PUT' }),

    onMutate: async ({ propertyId, saved }) => {
      await queryClient.cancelQueries({ queryKey: IDS_KEY }); // don't let an older fetch overwrite us
      const previous = queryClient.getQueryData(IDS_KEY);
      queryClient.setQueryData(IDS_KEY, (ids = []) =>
        saved ? ids.filter((id) => id !== propertyId) : [...ids, propertyId],
      );
      return { previous }; // handed to onError
    },
    onError: (err, vars, context) => queryClient.setQueryData(IDS_KEY, context.previous),
    // Either way, re-fetch favourites afterwards so everything matches the server.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favourites'] }),
  });
}
