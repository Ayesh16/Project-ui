import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

// Data hooks for the owner/agent portal.
//
// One listing is cached under ['properties', 'detail', id], the SAME key the
// public property page uses. The owner gets the full listing from that URL, so
// after an edit the editor, the preview page and the photo manager all show
// the saved version without re-fetching.

const detailKey = (id) => ['properties', 'detail', id];

// Every write to a listing returns the updated listing. Put it straight into
// the cache, and mark the lists that may contain it as stale.
function useListingSaved() {
  const queryClient = useQueryClient();
  return (property) => {
    queryClient.setQueryData(detailKey(property.id), property);
    queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    // Pausing, selling or editing a live listing changes what the public sees.
    queryClient.invalidateQueries({ queryKey: ['properties', 'search'] });
    queryClient.invalidateQueries({ queryKey: ['properties', 'similar'] });
  };
}

// ── Listings ────────────────────────────────────────────────────────────────

export function useMyListings({ status, page, limit }) {
  return useQuery({
    queryKey: ['owner', 'properties', { status, page, limit }],
    queryFn: () => api('/owner/properties', { query: { status, page, limit } }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateListing() {
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async (body) => (await api('/properties', { method: 'POST', body })).data.property,
    onSuccess: saved,
  });
}

export function useUpdateListing(id) {
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async (body) => (await api(`/properties/${id}`, { method: 'PATCH', body })).data.property,
    onSuccess: saved,
  });
}

// action: 'submit' | 'pause' | 'resume' | 'mark-sold' | 'renew'
export function useListingAction() {
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async ({ id, action }) => (await api(`/properties/${id}/${action}`, { method: 'POST' })).data.property,
    onSuccess: saved,
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api(`/properties/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: detailKey(id) });
      queryClient.invalidateQueries({ queryKey: ['owner', 'properties'] });
    },
  });
}

// ── Photos ──────────────────────────────────────────────────────────────────

export function useUploadImages(id) {
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async (files) => {
      const form = new FormData();
      for (const file of files) form.append('images', file); // the field name the API expects
      return (await api(`/properties/${id}/images`, { method: 'POST', body: form })).data.property;
    },
    onSuccess: saved,
  });
}

export function useDeleteImage(id) {
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async (imageId) => (await api(`/properties/${id}/images/${imageId}`, { method: 'DELETE' })).data.property,
    onSuccess: saved,
  });
}

// Reordering is optimistic: the photos move the moment the button is pressed,
// and move back if the server refuses.
export function useReorderImages(id) {
  const queryClient = useQueryClient();
  const saved = useListingSaved();
  return useMutation({
    mutationFn: async (imageIds) =>
      (await api(`/properties/${id}/images/order`, { method: 'PUT', body: { imageIds } })).data.property,
    onMutate: async (imageIds) => {
      await queryClient.cancelQueries({ queryKey: detailKey(id) }); // a late refetch must not undo the move
      const previous = queryClient.getQueryData(detailKey(id));
      if (previous) {
        const byId = new Map(previous.images.map((img) => [img.id, img]));
        queryClient.setQueryData(detailKey(id), {
          ...previous,
          images: imageIds.map((imgId, order) => ({ ...byId.get(imgId), order })),
        });
      }
      return { previous };
    },
    onError: (_err, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(detailKey(id), context.previous);
    },
    onSuccess: saved,
  });
}

// ── Enquiry inbox ───────────────────────────────────────────────────────────

export function useReceivedEnquiries({ status, propertyId, page }) {
  return useQuery({
    queryKey: ['owner', 'enquiries', { status, propertyId, page }],
    queryFn: () => api('/owner/enquiries', { query: { status, propertyId, page } }),
    placeholderData: keepPreviousData,
  });
}

export function useUpdateEnquiryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }) =>
      (await api(`/owner/enquiries/${id}`, { method: 'PATCH', body: { status } })).data.enquiry,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['owner', 'enquiries'] }),
  });
}
