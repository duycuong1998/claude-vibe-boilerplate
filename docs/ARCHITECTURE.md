# Architecture

Where code goes: `STRUCTURE.md`. Names: `NAMING.md`. SOLID: `.claude/rules/solid.md`.

## A request through the API

```
Browser → middleware → guard → pipe → controller → service → infra
                          ↓ an error at any step
                    error-handling chain → { error, code }
```

| Step       | Responsibility                                         | Stops when                      |
| ---------- | ------------------------------------------------------ | ------------------------------- |
| Middleware | Work common to every request, such as security headers |                                 |
| Guard      | Is the user signed in and allowed                      | Replies 401 or 403              |
| Pipe       | Does the input match the schema                        | Replies 400                     |
| Controller | Takes the request, calls the service                   |                                 |
| Service    | Business logic, including permission on each record    | Throws an `HttpException`       |
| Infra      | Database, file storage, external services              | Throws the error of the service |

Each step does its own job and passes the request on. Do not check permissions in a controller or input format in a service. The template has no guard yet because it has no sign-in.

## Chain of Responsibility

Several links stand in order. Each one either handles the request or passes it to the next. The sender does not need to know who will handle it.

The template provides `ResponsibilityChain` and `ChainHandler` in `apps/api/src/common/responsibility-chain.ts`. Error handling is the example to follow:

1. `HttpErrorHandler`: errors thrown by business code, whose message is sent as is.
2. `PrismaErrorHandler`: database constraint errors, turned into a clear message.
3. `fallback`: anything else is logged and gets a generic message without details.

To support a new kind of error, write another link and add it to the list in `setup-app.ts`. Existing links stay untouched.

### Use it when

- There are three or more ways to handle the same kind of request and exactly one accepts it: approving expenses by limit, choosing a notification channel, choosing a reader by file type.
- The order of priority matters, or ways of handling are often added and removed.

### Do not use it when

- There are only two branches: write an `if`.
- The choice depends on a fixed key, such as a status: use a lookup table.
- Every step must run: call them one after another in the service.

### How to write it

- One class per link, in its own `<name>.handler.ts` file. Links never call each other directly.
- Return `undefined` to pass. To refuse for good, return a refusal or throw, never `undefined`.
- Declare the order in one place, specific links first and general ones last.
- `fallback` must say clearly what happens when nobody accepts.
- Put a chain in the module it belongs to. Test each link and the order of the chain.
