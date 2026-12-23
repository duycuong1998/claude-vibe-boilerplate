# Comment rules

Every class and function has a TSDoc comment (`/** … */`) right above it. When you change a function, update its comment in the same turn.

## Required

| Thing                                                    | The comment contains                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Class                                                    | What it is responsible for                                                      |
| Function, method, named arrow function                   | What it does, `@param` for each parameter, `@returns` when it returns something |
| Constructor                                              | What it takes, `@param` for each parameter                                      |
| Function that may throw an error callers must know about | Also `@throws`: when it throws                                                  |

Not needed for functions written inline as an argument (`rows.map((row) => …)`), nor in test files, where the test name already explains.

## Example

```ts
/**
 * Permanently deletes a note.
 *
 * @param id - Id of the note to delete.
 * @throws NotFoundException when the note does not exist.
 */
async remove(id: string): Promise<void> {}

/**
 * Converts a database row into the data sent to the web app.
 *
 * @param row - Row from the notes table.
 * @returns Note with its time as an ISO 8601 string.
 */
function toNote(row: NoteRow): Note {}
```

## Make comments useful

- Say what the name and type do not: units, limits, empty cases, side effects, reasons. "`limit` - Maximum number of rows, 1 to 100" beats "`limit` - The limit".
- Leave types out of comments, TypeScript has them.
- Do not narrate the code line by line. If a part is hard to follow, rewrite it first, then explain why.
- A wrong comment is worse than none. Fix a comment as soon as it no longer matches the code.

## What is checked automatically

`pnpm lint` fails on a missing comment, description, `@param` or `@returns`, and on parameter names that do not match the code. No tool knows whether a comment is true, so tech-lead reviews that at acceptance.
