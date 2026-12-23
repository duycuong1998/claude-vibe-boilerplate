---
paths:
  - 'apps/web/**'
---

# Web rules

## Structure

`app` → `pages` → `features/<name>` → `shared`, imports only follow the arrows. `pnpm lint:boundaries` checks this.

- `pages`: one file per path, only assembles features.
- `features/<name>`: `api` (queries), `components`, `model` (pure functions, labels). The outside imports only through `index.ts`.
- `shared`: holds no business logic.

## Data

- Call the server through `apiClient` with a schema from `@app/shared`.
- Server data lives in TanStack Query, never copied into `useState`.
- Declare query keys in one place in `api`. After a successful write, refresh the related keys.
- Forms use React Hook Form with `zodResolver` and a schema from `@app/shared`.

## Screens

- Show every state: loading, error (with a retry button), empty, with data.
- Show server errors as they are, through `ErrorMessage`.
- Buttons are `<button>`, inputs have a `<label>`, and everything works with a keyboard.
- Colors, font sizes and spacing come from `styles/tokens.css`. CSS goes in `Name.module.css` next to the component.
- Look at it on both a wide screen and a phone.

## Tests

- Test what users see: `getByRole`, `getByLabelText`, `userEvent`. Fake the server with MSW.
- Wait with `findBy*`, never with timers.
