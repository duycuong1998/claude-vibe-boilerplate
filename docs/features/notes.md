# Notes

Stores short notes. This is the sample feature of the template, to follow when writing a new one.

## How to use

1. Open the first page, fill in "Title" and "Content", then press "Add note".
2. The new note appears at the top of the list below.
3. Press "Delete" on a note you no longer need. It is deleted at once, without confirmation, and cannot be restored.

## Rules

- The title is required, at most 200 characters. The content may be empty, at most 5000 characters.
- Leading and trailing spaces are removed on save.
- The list shows the newest notes first and only the latest 100.

## Permissions

None yet. Anyone who can open the page can view, add and delete, because the template has no sign-in.

## Technical details

- Page: `/`
- API: `GET /api/notes`, `POST /api/notes`, `DELETE /api/notes/:id`
- Database table: `notes`
- Visual overview: `docs/artifacts/notes.html`
- Code: `packages/shared/src/note.ts`, `apps/api/prisma/schema/note.prisma`, `apps/api/src/modules/notes`, `apps/web/src/features/notes`, `apps/web/src/pages/NotesPage.tsx`

| When                         | HTTP status | Message                                 |
| ---------------------------- | ----------- | --------------------------------------- |
| Title is missing             | 400         | "Enter a title"                         |
| Title is too long            | 400         | "Title can have at most 200 characters" |
| Deleting a note that is gone | 404         | "Note not found"                        |

## Not done yet

Editing, searching, pagination.

## History

| Date       | Change                                                                | Task     |
| ---------- | --------------------------------------------------------------------- | -------- |
| 2026-12-24 | Limits, paths and error codes moved to constants. Behavior unchanged. | Template |
| 2026-12-23 | On-screen text and error messages changed to English.                 | Template |
| 2026-12-23 | Add, list and delete.                                                 | Template |
