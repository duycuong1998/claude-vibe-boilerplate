---
name: adr
description: Records a technical decision and waits for approval. Use when adding a package, changing a rule or the project structure, or when the user types /adr.
argument-hint: <decision>
---

Decision: $ARGUMENTS

1. Copy `docs/adr/0000-template.md` to `docs/adr/<next number>-<name>.md` with status `Proposed`.
2. Give at least two options, one of them being to change nothing.
3. Present it to the project owner. Apply it only once approved, then set the status to `Approved` with the date.

If the change touches hard rules (eslint, tsconfig, hooks, settings), the project owner edits those files. Put the exact change in the ADR.
