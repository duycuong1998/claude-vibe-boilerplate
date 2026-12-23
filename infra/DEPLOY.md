# Deploying

Only when the project owner asks for it. Everything runs in Docker. Never run Node directly on a server and never edit code there.

## Servers

| Environment | Web address | Machine and folder | Environment file |
| ----------- | ----------- | ------------------ | ---------------- |

The environment is `dev`, `stg` or `production`, one line each.

The environment file stays on the server with mode `0600` and holds: `PROJECT_NAME`, `WEB_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`. Use only letters and digits in the PostgreSQL password, because it is part of the connection URL.

## Two commits per deploy

This applies to `dev`, `stg` and `production`.

| Commit      | Contains                                                                                                                                   | When                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| **1. Code** | Code, tests, migrations, configuration, and the documents describing the code: `docs/features`, `docs/artifacts`, `docs/adr`, `docs/tasks` | Before deploying. This is the version that ships, and its hash is the image tag |
| **2. Log**  | Only `infra/DEPLOY.md` (the Log table), `docs/PROGRESS.md`, `docs/HANDOFF.md`                                                              | After deploying and checking, even when it failed or was rolled back            |

- The log commit records the hash of commit 1 and is named `docs: deploy <commit hash> to <environment>`. It is not deployed itself.
- If code has to change during a deploy, make a new code commit and start over. Never add code to the log commit.
- Deploying the same version to another environment needs no new code commit, only another log commit.
- When the project owner asks to deploy, that covers both commits.

## Steps

In the commands below, `dc` is:

```bash
export IMAGE_TAG=<short commit hash>
dc() { docker compose -f infra/compose.prod.yaml --env-file <environment file> "$@"; }
```

1. **Check the code commit:** `pnpm release:check-code`. If there are uncommitted changes, or a commit mixes code with log files, split them first.
2. **Check packages:** `pnpm check:deps` on the development machine. Stop and tell the project owner if a high-severity vulnerability remains.
3. **Copy the code.** Export the exact pushed commit with `git archive` and unpack it into a new folder named after the commit hash.
4. **Build the images:** `dc build`. The old version keeps running.
5. **Back up the database:**

   ```bash
   dc exec -T postgres sh -c 'pg_dump -Fc -U "$POSTGRES_USER" "$POSTGRES_DB"' > <backup folder>/<time>-before-$IMAGE_TAG.dump
   ```

   Check that the file has a sensible size. Files live in the `seaweedfs` volume and need their own regular backup.

6. **Start the new version:** `dc up -d --wait`. Migrations run first. If they fail, the new api does not start.
7. **Verify:** open `/api/health`, open the web app, try the changed feature, read `dc logs --since 5m api`.
8. **Write the log:** add a line to the Log table, update `docs/PROGRESS.md` and `docs/HANDOFF.md`, commit them on their own, then run `pnpm release:check-log`.

## Rolling back

Set `IMAGE_TAG` to the previous hash and run `dc up -d --wait`, so keep at least the last 3 images. This does not undo migrations, which is why migrations must also work with the previous code. Restoring a backup loses the data created since the deploy, so ask the project owner first.

## Log

| Time | Environment | Commit | Backup file | Result |
| ---- | ----------- | ------ | ----------- | ------ |
