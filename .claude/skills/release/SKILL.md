---
name: release
description: Deploys a new version to a server with Docker. Use only when the project owner asks to deploy in this very session, in any language.
---

Follow `infra/DEPLOY.md`. If its table of servers is empty, stop and ask.

Before touching a server, check that:

- The project owner asked to deploy in this session, and the environment is clear (`dev`, `stg` or `production`).
- The working tree is clean, the commit is pushed, and `pnpm check` passes on that exact commit.
- You have read the migrations that will run. If one loses data, ask again.

If the backup fails or its file is empty, stop and do not deploy. If the checks after deploying fail, roll back, then report.

Add a line to the log in `infra/DEPLOY.md`: time, environment, commit hash, backup file, result.
