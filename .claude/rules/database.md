---
paths:
  - 'apps/api/prisma/**'
---

# Database rules

- To change the structure: edit `prisma/schema`, run `pnpm db:migrate --name <migration_name>`, then read the generated SQL.
- Never edit a committed migration. Fix mistakes with a new one.
- Removing or renaming a column that holds data takes two releases: first add the new column and copy the data, later drop the old column.
- A migration that loses data must be stated in the scenario and approved by the project owner.
- Tables and columns use `snake_case` in the database through `@map` and `@@map`. Times use `Timestamptz`.
- Columns often used for filtering or sorting need an index.
