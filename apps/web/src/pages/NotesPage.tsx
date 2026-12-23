import { NoteForm, NoteList } from '@/features/notes';

/**
 * Notes page, only assembles the parts of the feature.
 *
 * @returns The add form and the list.
 */
export function NotesPage() {
  return (
    <main>
      <h1>Notes</h1>
      <NoteForm />
      <NoteList />
    </main>
  );
}
