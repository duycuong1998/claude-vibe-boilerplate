import { createNoteSchema, type Note } from '@app/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import { server } from '@/test/server';
import { NotesPage } from './NotesPage';

const sample: Note = {
  id: '6f1c9c1e-3b7a-4d53-9c55-0d2f5f1f7a01',
  title: 'Sample note',
  content: 'Sample content',
  createdAt: '2026-01-01T00:00:00.000Z',
};

/** Fake server keeping the list in memory, enough for adding and deleting. */
function mockNotes(initial: Note[]) {
  let notes = initial;
  server.use(
    http.get('*/api/notes', () => HttpResponse.json(notes)),
    http.post('*/api/notes', async ({ request }) => {
      const input = createNoteSchema.parse(await request.json());
      const note = { ...sample, ...input, id: crypto.randomUUID() };
      notes = [note, ...notes];
      return HttpResponse.json(note, { status: 201 });
    }),
    http.delete('*/api/notes/:id', ({ params }) => {
      notes = notes.filter((note) => note.id !== params['id']);
      return new HttpResponse(null, { status: 204 });
    }),
  );
}

describe('NotesPage', () => {
  it('shows the empty state, then the added note, and clears the form', async () => {
    mockNotes([]);
    const user = userEvent.setup();
    renderWithProviders(<NotesPage />);
    expect(await screen.findByText('No notes yet.')).toBeVisible();

    await user.type(screen.getByLabelText('Title'), 'New task');
    await user.click(screen.getByRole('button', { name: 'Add note' }));
    expect(await screen.findByRole('heading', { name: 'New task' })).toBeVisible();
    expect(screen.getByLabelText('Title')).toHaveValue('');
  });

  it('does not submit without a title', async () => {
    mockNotes([]);
    const user = userEvent.setup();
    renderWithProviders(<NotesPage />);
    await user.click(screen.getByRole('button', { name: 'Add note' }));
    expect(await screen.findByText('Enter a title')).toBeVisible();
  });

  it('deletes a note', async () => {
    mockNotes([sample]);
    const user = userEvent.setup();
    renderWithProviders(<NotesPage />);
    await user.click(await screen.findByRole('button', { name: 'Delete Sample note' }));
    expect(await screen.findByText('No notes yet.')).toBeVisible();
  });

  it('shows the server error as is and allows a retry', async () => {
    server.use(
      http.get('*/api/notes', () =>
        HttpResponse.json(
          { error: 'You are not allowed to view this', code: 'FORBIDDEN' },
          { status: 403 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<NotesPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('You are not allowed to view this');

    mockNotes([sample]);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Sample note' })).toBeVisible();
  });
});
