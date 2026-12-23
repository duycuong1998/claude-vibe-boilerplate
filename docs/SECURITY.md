# Security rules

They apply to all work, including small tasks. Work touching sign-in, permissions, real data or servers always follows the big-task workflow.

## Permissions

1. Deny by default. A public endpoint must be marked as public, with a reason.
2. Check at two levels: the guard checks sign-in and role, the service checks whether this person may touch **this exact record**. Knowing the id of a record does not give access to it.
3. Lists, searches, exports and counts are filtered by permission too.
4. User, role and organization come from the session, never from data sent by the browser.
5. Every endpoint needing permission has tests: not signed in 401, wrong role 403, a record of someone else.

## Sign-in and sessions

1. Prefer an existing sign-in system. Building one requires an ADR first.
2. The session lives in a cookie with `HttpOnly`, `Secure` and `SameSite=Lax`. Never put a token in `localStorage` or in a URL.
3. Hash passwords with Argon2id. Never write your own cryptography.
4. Limit attempts at signing in, resetting a password and sending codes. Failure messages never reveal whether an account exists.
5. Changing a password, locking an account or changing permissions ends its existing sessions.
6. Requests that change data must check `Origin` or an anti-forgery token.

## Input and output

1. All input goes through a Zod schema on the server: body, path parameters, query parameters. Strings, arrays and page sizes have upper limits.
2. Query with Prisma or `$queryRaw` as a tagged template. Never build SQL from strings.
3. Return only the fields the screen needs. Never return database rows directly.
4. Unexpected errors reveal no details. The error-handling chain takes care of this.
5. The web app never inserts HTML strings. Links entered by users may only be `http` or `https`.
6. When the server calls an address entered by a user, allow only listed domains and block internal network addresses.

## Uploaded files

1. Limit the size, and check the type from the content rather than the extension.
2. The server generates file keys. The file store is never exposed to the internet.
3. Downloads go through the API with a permission check. Types a browser can run (HTML, SVG) are served as downloads.

## Secrets and personal data

1. Secrets live only in `.env` or in the environment file on the server. Each project and environment has its own keys.
2. If a secret leaks, replace it at once and tell the project owner. Removing it from the code is not enough.
3. Variables starting with `VITE_` end up in code sent to the browser. Never put a secret there.
4. Never log passwords, tokens, cookies or private content.
5. Tests, screenshots, documents and AI prompts use made-up data only.
6. Collect only the personal data you need. Sending user data to an external service needs approval from the project owner.

## Packages and servers

1. Adding a package needs an ADR: who maintains it, is it still updated, is it really needed.
2. Run `pnpm check:deps` before deploying. High-severity vulnerabilities are patched, or accepted by the project owner in an ADR.
3. The web app runs behind HTTPS. PostgreSQL and SeaweedFS expose no public port. Containers run as a regular user.
4. Backups exist, and restoring from one has been tried.

## Important actions leave a trace

Signing in, changing permissions, deleting and exporting data: record who did what, on which record, and when.

## What is checked automatically

| Check                                                        | By                                 |
| ------------------------------------------------------------ | ---------------------------------- |
| Well-known secret formats, `.env` files, private keys        | `pnpm check` (`check-secrets`)     |
| SQL built from strings, `eval`, HTML strings, `localStorage` | `pnpm lint`                        |
| Published package vulnerabilities                            | `pnpm check:deps`, needs a network |
| Claude reading or changing `.env`                            | Hooks and permissions in `.claude` |
| Claude wiping the database or data volumes                   | Hooks in `.claude`                 |

No tool knows whether permissions match the business rules. The tester and tech-lead go through each item above at acceptance and note which ones do not apply.

## Not in the template yet

Finish these before using real data:

- [ ] Sign-in, permissions, protection against forged requests
- [ ] Rate limiting
- [ ] Security headers for the web app in nginx (the API already has them through helmet)
- [ ] A log of important actions
- [ ] Scheduled backups and one tested restore
