import { noteListSchema, noteSchema, type CreateNote } from '@app/shared';
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/shared/api';

const NOTES_PATH = '/notes';
const noteKeys = { all: ['notes'] as const };

/** Query for the note list, used with `useQuery`. */
export const noteListQuery = queryOptions({
  queryKey: noteKeys.all,
  queryFn: () => apiClient.get(NOTES_PATH, noteListSchema),
});

/**
 * Creates a note, then reloads the list.
 *
 * @returns Mutation taking a title and content, resolving to the created note.
 */
export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateNote) => apiClient.post(NOTES_PATH, input, noteSchema),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: noteKeys.all }),
  });
}

/**
 * Deletes a note, then reloads the list.
 *
 * @returns Mutation taking a note id.
 */
export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`${NOTES_PATH}/${encodeURIComponent(id)}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: noteKeys.all }),
  });
}
