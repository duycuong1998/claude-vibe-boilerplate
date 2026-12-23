---
name: start-session
description: Starts a work session. Use when the project owner asks where things stand or says to continue, or when the user types /start-session.
---

1. Run `git status --short`, `git branch --show-current` and `git log --oneline -5`. If there is a remote and the working tree is clean, run `git pull --ff-only`.
2. Read `docs/HANDOFF.md` and `docs/PROGRESS.md`.
3. Report in 2 to 4 lines: the current branch, unfinished work, and what you suggest doing next.

If there are uncommitted changes the handoff does not mention, ask before editing code, because another session may be working on them.
