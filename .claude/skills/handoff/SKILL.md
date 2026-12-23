---
name: handoff
description: Ends a work session and records the state for the next one. Use when the project owner wants to hand off, take a break or switch accounts, or types /handoff.
---

1. Run `pnpm check`. If it fails, describe the failure in the handoff.
2. Rewrite `docs/HANDOFF.md`, keeping the fields in that file. Write for someone who knows nothing about this session.
3. Update `docs/PROGRESS.md`.
4. Look at `git status` and `git diff`: no secrets or real data. Ask the project owner before committing and pushing, unless already told to.
5. Report in three lines: done, unfinished, next.
