---
paths:
  - 'apps/api/**'
  - 'packages/shared/**'
---

# Api rules

- One folder per feature in `src/modules`. The controller takes and returns data, the service holds the business logic and calls Prisma.
- Use another module only through its service, never import its internal files.
- Validate input with `ZodPipe` and a schema from `@app/shared`. Return exactly the types of `@app/shared`, never database rows.
- For expected errors, throw a NestJS `HttpException` with an English message written for users. `ErrorFilter` turns it into `{ error, code }`.
- Every list has a row limit.
- Read configuration through `APP_CONFIG`. New variables go into `config.ts` and `.env.example`.
- Every endpoint has tests in `test/` running against a real PostgreSQL: success, invalid input, no permission.
