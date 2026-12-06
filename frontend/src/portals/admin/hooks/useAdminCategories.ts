import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import type { Categorie } from '../../../lib/api-types';

// Console et boutique : une catégorie créée ou renommée apparaît aussitôt
// dans les filtres de la vitrine.
function invalidateCategories(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] }),
    queryClient.invalidateQueries({ queryKey: ['public'] }),
  ]);
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => api.get<Categorie[]>('/categories/admin'),
  });
}

export interface CategorieFormInput {
  nom: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  ordre?: number;
  parentId?: string;
  actif?: boolean;
}

export function useCreateCategorie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CategorieFormInput) => api.post<Categorie>('/categories', input),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

export function useUpdateCategorie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: CategorieFormInput & { id: string }) =>
      api.patch<Categorie>(`/categories/${id}`, input),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

export function useDeleteCategorie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/categories/${id}`),
    onSuccess: () => invalidateCategories(queryClient),
  });
}
