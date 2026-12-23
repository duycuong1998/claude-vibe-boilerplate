import { useQuery } from '@tanstack/react-query';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { noteListQuery, useDeleteNote } from '../api/noteQueries';
import styles from './NoteList.module.css';

/**
 * List of notes, each with a delete button.
 *
 * @returns The list, or its loading, error or empty state.
 */
export function NoteList() {
  const notes = useQuery(noteListQuery);
  const deleteNote = useDeleteNote();

  if (notes.isPending) return <p role="status">Loading…</p>;
  if (notes.isError) {
    return <ErrorMessage error={notes.error} onRetry={() => void notes.refetch()} />;
  }
  if (notes.data.length === 0) return <p>No notes yet.</p>;

  return (
    <>
      {deleteNote.isError && <ErrorMessage error={deleteNote.error} />}
      <ul className={styles.list}>
        {notes.data.map((note) => (
          <li key={note.id} className={styles.item}>
            <div>
              <h2>{note.title}</h2>
              <p className={styles.content}>{note.content}</p>
            </div>
            <button
              type="button"
              aria-label={`Delete ${note.title}`}
              disabled={deleteNote.isPending}
              onClick={() => {
                deleteNote.mutate(note.id);
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
