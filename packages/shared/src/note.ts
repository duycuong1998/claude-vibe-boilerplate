import { z } from 'zod';

export const NOTE_TITLE_MAX_LENGTH = 200;
export const NOTE_CONTENT_MAX_LENGTH = 5000;

export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title')
    .max(
      NOTE_TITLE_MAX_LENGTH,
      `Title can have at most ${String(NOTE_TITLE_MAX_LENGTH)} characters`,
    ),
  content: z
    .string()
    .trim()
    .max(
      NOTE_CONTENT_MAX_LENGTH,
      `Content can have at most ${String(NOTE_CONTENT_MAX_LENGTH)} characters`,
    ),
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
