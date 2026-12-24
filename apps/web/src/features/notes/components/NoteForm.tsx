import { createNoteSchema, type CreateNote } from '@app/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { useCreateNote } from '../api/noteQueries';
import styles from './NoteForm.module.css';

const CONTENT_ROWS = 3;
const IDS = {
  title: 'note-title',
  titleError: 'note-title-error',
  content: 'note-content',
  contentError: 'note-content-error',
} as const;

/**
 * Form for adding a note. Clears its fields after saving and keeps the typed text on failure.
 *
 * @returns The form with field errors and the server error.
 */
export function NoteForm() {
  const createNote = useCreateNote();
  const { register, handleSubmit, reset, formState } = useForm<CreateNote>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: { title: '', content: '' },
  });
  const { errors } = formState;

  const submit = handleSubmit((input) => {
    createNote.mutate(input, {
      onSuccess: () => {
        reset();
      },
    });
  });

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)} noValidate>
      {createNote.isError && <ErrorMessage error={createNote.error} />}
      <label htmlFor={IDS.title}>Title</label>
      <input
        id={IDS.title}
        aria-invalid={errors.title !== undefined}
        aria-describedby={IDS.titleError}
        {...register('title')}
      />
      <p id={IDS.titleError} className={styles.error}>
        {errors.title?.message}
      </p>
      <label htmlFor={IDS.content}>Content</label>
      <textarea
        id={IDS.content}
        rows={CONTENT_ROWS}
        aria-invalid={errors.content !== undefined}
        aria-describedby={IDS.contentError}
        {...register('content')}
      />
      <p id={IDS.contentError} className={styles.error}>
        {errors.content?.message}
      </p>
      <button type="submit" disabled={createNote.isPending}>
        Add note
      </button>
    </form>
  );
}
