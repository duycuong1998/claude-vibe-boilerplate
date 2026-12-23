# Vibe coding project template

React web app, NestJS api, PostgreSQL and SeaweedFS file storage, with rules and workflows for Claude Code.

<!-- template-only -->

## Create a project

In this template folder:

```bash
pnpm create-project ../my-project "Project name"
```

The command copies the template to a new folder, renames it, creates `.env` with random passwords and initializes git. The MIT license of the template is not copied, so each project picks its own. If the folder already exists the command stops and overwrites nothing.

<!-- /template-only -->

## Run

Requires Node 22.12 or later, pnpm (`corepack enable`) and Docker Desktop.

**Everything in Docker** (web, api, PostgreSQL, SeaweedFS):

```bash
pnpm docker:dev
```

Open http://localhost:5173. The first run takes a few minutes to build the image. Keep this window open: changes in `apps` or `packages` reload automatically, new migrations run by themselves, and a dependency change rebuilds the image. Stop with Ctrl+C and remove the containers with `pnpm docker:down`. The data stays.

**Or run web and api directly on your machine**, with only the database and file storage in Docker:

```bash
pnpm install
pnpm services:up  # starts PostgreSQL and SeaweedFS
pnpm db:deploy    # creates the tables
pnpm dev
```

`pnpm check` and `pnpm db:migrate` run on your machine, so they need `pnpm install` either way. Do not run both ways at once, they use the same ports.

If there is no `.env`, copy it from `.env.example`. If PostgreSQL already uses port 5432, or two projects run at the same time, change the ports in `.env`, including those in the connection URLs.

## Work with Claude

Open Claude Code in the **root folder** of the project so every rule and hook is loaded.

| To                              | Say                                  |
| ------------------------------- | ------------------------------------ |
| Start the project               | "Ask me questions to fill the spec"  |
| See where things stand          | `/start-session`                     |
| Fix a bug or make a small tweak | `/small-task <description>`          |
| Build a new feature             | `/big-task <description>`            |
| Run every check                 | `/check`                             |
| Take a break or switch accounts | `/handoff`                           |
| Deploy                          | "Deploy to dev", `stg`, `production` |

<!-- sample-only -->

## Remove the sample feature

The notes feature is only an example to follow. When you no longer need it:

```bash
pnpm remove-sample
pnpm check
```

The command deletes the code, tests and documents of notes, replaces the first page with an empty one and adds a migration that drops the `notes` table. The next migration run deletes every saved note.

<!-- /sample-only -->

## Not included yet

Sign-in, permissions and a few other security items, listed at the end of `docs/SECURITY.md`. Finish them before using real data.
