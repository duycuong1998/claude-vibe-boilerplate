# Naming rules

Names are in English and say what the thing is or does. Look up business terms in `GLOSSARY.md`. Each concept uses one word across the whole project.

## Case

| Thing                                 | Case         | Example                                      |
| ------------------------------------- | ------------ | -------------------------------------------- |
| Variable, parameter, function, method | `camelCase`  | `noteCount`, `createNote()`                  |
| Class, type, interface                | `PascalCase` | `NotesService`, `CreateNote`                 |
| React component                       | `PascalCase` | `NoteList`                                   |
| Fixed constant at the top of a file   | `UPPER_CASE` | `MAX_NOTES`                                  |
| Zod schema                            | `camelCase`  | `createNoteSchema`, its type is `CreateNote` |
| File in `api` and `shared`            | `kebab-case` | `notes.service.ts`, `s3-file-storage.ts`     |
| File in `web`: component, class       | `PascalCase` | `NoteList.tsx`, `NoteList.module.css`        |
| Other files in `web`                  | `camelCase`  | `noteQueries.ts`                             |
| Folder, git branch                    | `kebab-case` | `purchase-orders`, `claude/export-file`      |
| Database table, column                | `snake_case` | table `notes`, column `created_at`           |
| API path                              | `kebab-case` | `/api/purchase-orders/:id`                   |
| Environment variable                  | `UPPER_CASE` | `S3_BUCKET`                                  |

## Variables

- Booleans start with `is`, `has`, `can` or `should`: `isPending`, `canDelete`. Use the positive form, not `isNotReady`.
- Lists are plural: `notes`. Lookup tables use `By`: `userById`.
- Numbers with a unit name it: `timeoutMs`, `sizeBytes`. Points in time end in `At`: `createdAt`.
- No home-made abbreviations: `quantity`, not `qty`. Common ones such as `id`, `url`, `api` are fine. One-letter names are only for one-line functions.
- Avoid vague names when a specific one exists: `data`, `info`, `temp`, `item2`.

## Functions

- Start with a verb that says exactly what the function does.
- `getX` returns the thing or throws when it is missing, `findX` may return `null`, `listX` returns a list. In a service that already names the subject, drop the repetition: `notesService.list()`.
- Changing data: `create`, `update`, `remove`. Converting: `toNote`. Yes-or-no checks: `isExpired()`.
- Hooks start with `use`: `useCreateNote`.
- Event props start with `on` (`onRetry`), the inner handler starts with `handle` (`handleRetry`).

## Classes and types

- A noun plus its role: `NotesController`, `NotesService`, `NotesModule`, `ErrorFilter`.
- A contract is named after the concept, the implementation adds the technology in front: `FileStorage` and `S3FileStorage`. No `I` or `T` prefix.
- Component props: `<Component>Props`, for example `ErrorMessageProps`.
- Avoid `Manager`, `Helper` and `Utils`: they usually mean a class doing too many jobs.

## What is checked automatically

`pnpm lint` checks the case of variables, functions, classes and types, the prefix of booleans, and the `I` and `T` prefixes. `pnpm lint:filenames` checks source file and folder names. No tool knows whether a name is accurate, so tech-lead reviews that at acceptance.
