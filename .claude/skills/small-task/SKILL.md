---
name: small-task
description: Workflow for small tasks such as bug fixes, wording and minor UI changes. Not for work touching sign-in, permissions, database structure or servers.
argument-hint: <task description>
---

Task: $ARGUMENTS

1. If you are on `main`, create the branch `claude/<task-name>`.
2. For a bug: first write a test that reproduces it and watch it fail. For anything else: add or change a test for the new behavior.
3. Stay within the scope. If you notice another problem, report it instead of fixing it along the way.
4. If a feature changed, update its document and artifact. Run `pnpm check`. If the UI changed, look at it in a browser, or say clearly that you could not.
5. Add a line to `docs/PROGRESS.md`.
6. Report: what changed, what was checked, what was not. Commit once the project owner agrees.

If it turns out the database, permissions or several features have to change, stop and switch to the `big-task` skill.
