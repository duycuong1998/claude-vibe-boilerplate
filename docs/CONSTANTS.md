# Constants

No hardcoded values in `apps/api`, `apps/web` or `packages/shared`. A value that carries meaning gets a named `const`, and the rest of the code uses the name.

```ts
// Wrong: what is 100, and where else is it written?
take: 100;

// Right
const MAX_NOTES = 100;
take: MAX_NOTES;
```

## What needs a constant

- Numbers: limits, sizes, durations, page sizes, retry counts, HTTP statuses. On the API, use `HttpStatus` from NestJS for statuses.
- API paths, page addresses and URLs.
- Text the code branches on: roles, statuses, error codes. Never write `role === 'admin'`.
- Any text written in more than one place: messages, element ids, keys, header names.

## What does not

- `0` and `1` when they only mean "none", "first" or "one more". When they carry another meaning, name them.
- A label or message shown in one place only. It stays where it is shown, so the screen is easy to read.
- The route in a NestJS decorator, for example `@Controller('notes')`.
- Test files. A test may write the expected value out, so a wrong constant is caught.

## Where to put it

| Used by                                 | Put it in                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------- |
| One file                                | Top of that file                                                           |
| Several files of one API module         | `apps/api/src/modules/<name>/<name>.constants.ts`                          |
| Several files of one web feature        | `apps/web/src/features/<name>/model/constants.ts`                          |
| Links and the router                    | `ROUTES` in `apps/web/src/shared/routes.ts`                                |
| Both web and API                        | `packages/shared/src/<name>.ts`, for example `NOTE_TITLE_MAX_LENGTH`       |
| Differs between dev, stg and production | Not a constant: an environment variable in `apps/api/src/config/config.ts` |
| Passwords, keys, tokens                 | Never in code, see `SECURITY.md`                                           |
| Colors, font sizes, spacing             | `apps/web/src/styles/tokens.css`                                           |

Do not collect every constant of the project in one file. A constant lives next to the code it belongs to.

## How to write it

- `UPPER_CASE`, named after the meaning, not the value: `MAX_NOTES`, not `ONE_HUNDRED`.
- Include the unit: `UPLOAD_TIMEOUT_MS`, `MAX_FILE_SIZE_BYTES`. Write long durations as a product: `15 * 60 * 1000`.
- Group related values in one object with `as const`: `ERROR_CODES.NOT_FOUND`.
- Build messages from the constant, so the text never disagrees with the limit.
- Add a comment when the reason for the value is not obvious.

## What is checked automatically

`pnpm lint` fails on numbers other than `0` and `1`, on paths and URLs, and on comparing with a piece of text, unless the value belongs to a `const` at the top of a file. It also fails when the API reads `process.env` outside `src/config`. Repeated text and unclear names are not caught, so tech-lead reviews those at acceptance.
