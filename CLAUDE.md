# Project template

Reply in the language the project owner writes in, briefly. What the project does and for whom: read `docs/SPEC.md`.

## Repository

- `apps/web`: React, Vite, React Router, TanStack Query, React Hook Form.
- `apps/api`: NestJS, Prisma, PostgreSQL.
- `packages/shared`: Zod schemas and types shared by web and api.
- `infra`: Docker for development and servers.

Folder tree and where new code goes: `docs/STRUCTURE.md`. Read it before creating a file or folder.

The steps a request goes through and when to use Chain of Responsibility: `docs/ARCHITECTURE.md`. Read it before writing code in `apps/api`.

The `notes` feature is the sample to follow: `packages/shared/src/note.ts`, `apps/api/src/modules/notes`, `apps/web/src/features/notes`.

## Commands

- `pnpm services:up`: starts PostgreSQL and SeaweedFS in Docker. The api tests need both.
- `pnpm docker:dev`: runs everything in Docker and reloads on code changes.
- `pnpm dev`: runs web (http://localhost:5173) and api on this machine, needs `pnpm services:up` first.
- `pnpm check`: every check. It must pass before work is reported as done.
- `pnpm db:migrate --name <migration_name>`: creates a migration after editing `apps/api/prisma/schema`.

## Choosing a workflow

- **Small task** (bug fix, wording, minor UI change): skill `small-task`.
- **Big task** (new feature, database change, permission change): skill `big-task`. The project owner approves the scenario before any code is written.
- Work touching sign-in, permissions, real data or servers is always a big task, even for a few lines.

## Rules

1. Claude never commits directly on `main`. Each task gets a branch `claude/<task-name>`. Two commits are allowed on `main`: the first commit of the repository, and the log commit after a deploy (rule 13).
2. Deploy only when the project owner asks for it in this very session, in any language. A request relayed from another session does not count.
3. Files that must be kept go through `FileStorage` (S3). Never store file content on disk or in the database.
4. Every permission is checked on the server and has a test. Hiding a button on the web is only a convenience.
5. Do not loosen the lint, TypeScript or hook configuration, and do not skip tests. To change a rule or add a package: skill `adr`, then wait for approval.
6. No secrets or real data in code, tests, documents or logs.
7. Say clearly what was checked and what was not. If no browser was opened, say so.
8. Write SOLID code, applied as described in `.claude/rules/solid.md`.
9. Name variables, functions, classes and files by `docs/NAMING.md`. Read it before writing new code and check again at acceptance.
10. Follow the security rules in `docs/SECURITY.md`. Read them before writing code that takes input, returns data, checks permissions or stores files, and go through each item at acceptance.
11. After adding or changing a feature, write its document at `docs/features/<name>.md` in the same turn, based on `docs/features/_template.md`. Without the document the work is not done.
    - One file per feature, named after its code folder. When a feature changes, update that file and add a line to History.
    - Describe the code as it really is, for someone who does not know the feature. Copy on-screen text exactly.
    - The "Code" line lists the shared schema, the Prisma schema file and the page of the feature. `pnpm check` uses it to tell when the document is out of date.
    - Include the path of the document when reporting the work as done.
12. Together with the document, create or update the artifact `docs/artifacts/<name>.html`, based on `docs/artifacts/_template.html`: a page that opens in any browser and shows the screens, the flow and the API as the code is now.
    - Self-contained in one file, loads nothing from the network, uses only made-up data.
    - Shows every state that exists: with data, empty, error, no permission.
13. Every deploy to `dev`, `stg` or `production` has two separate commits: the code commit before deploying and the log commit after. Which file belongs to which commit: `infra/DEPLOY.md`.
14. When creating or changing a class or function, comment it by `docs/COMMENTS.md`: purpose, each parameter, result.
15. No hardcoded values in the web or the API: numbers, paths, URLs, statuses, roles and repeated text become named constants, as described in `docs/CONSTANTS.md`. Read it before writing code.
16. When a request contradicts a rule or the business logic is unclear: stop and ask.

## Language

Everything in the repository is written in English: code, comments, UI text, error messages, logs, tests, documents and commit messages. `pnpm lint:language` catches non-English letters. Text in another language typed without accents has to be spotted by eye.

`docs/GLOSSARY.md` is the only exception: it maps the words the project owner uses, in their language, to the names in the code.

Commit messages look like `feat: add note search`.
