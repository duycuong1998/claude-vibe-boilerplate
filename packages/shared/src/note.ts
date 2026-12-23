import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title')
    .max(200, 'Title can have at most 200 characters'),
  content: z.string().trim().max(5000, 'Content can have at most 5000 characters'),
});
export type CreateNote = z.infer<typeof createNoteSchema>;

export const noteSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  content: z.string(),
  createdAt: z.iso.datetime(),
});
export type Note = z.infer<typeof noteSchema>;

export const noteListSchema = z.array(noteSchema);
