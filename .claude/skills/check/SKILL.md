---
name: check
description: Runs every check and fixes what fails. Use when asked to check, before a commit, or when the user types /check.
---

Run `pnpm check`. If the api tests cannot reach the database or file storage, run `pnpm services:up` first.

When something fails, find the cause and fix the code. Never change configuration, drop a test or change what a test expects just to make it pass.

Report the real result: how many tests passed, what still fails and why.
