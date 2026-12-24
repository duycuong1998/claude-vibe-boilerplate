# Proposal: a standard template for vibe coding

Draft of 2026-12-23. The stack is settled: React, NestJS and PostgreSQL. The workflow and rules below are still open to feedback from the project owner.

## Goal

Copying the template gives a new project where Claude works correctly from the first session: it knows the rules and the workflow, checks its own work before reporting it as done, and does not do things it should ask about first.

## Starting point

The template is distilled from rules, agents, commands and hooks used in earlier projects, without their project-specific parts:

- Three roles (tech-lead, dev, tester), hooks that stop rule bypassing, ADRs (records of technical decisions), and boundary checks between features.
- No direct commits on the production branch. Files are stored in SeaweedFS over S3.
- Deploy only when the project owner asks, only with Docker, with the commit hash as image tag and a backup taken first.
- A pnpm monorepo (web, api and shared code in one repository), with documents updated together with the code.

## Structure

```
CLAUDE.md               Core rules, under 100 lines, pointing to detailed documents
README.md               How to run, how to create a project from the template
.claude/
  settings.json         Permissions: allow / ask / deny
  agents/               tech-lead, dev, tester
  skills/               start-session, big-task, small-task, check, handoff, adr, release
  hooks/                Block dangerous commands, format, check before a turn ends
  rules/                Rules for web, api, database, file storage, SOLID
apps/
  web/                  React + Vite + TypeScript
  api/                  NestJS + Prisma + PostgreSQL
packages/
  shared/               Types and Zod schemas shared by web and api
docs/
  SPEC.md               What the project does, for whom, and what it does not do
  PROGRESS.md           Current and next work
  HANDOFF.md            State at the end of each session
  features/             One document per feature
  artifacts/            One HTML page per feature, showing it visually
  COMMENTS.md           Comment rules for classes and functions
  CONSTANTS.md          No hardcoded values: what becomes a constant and where it goes
  ARCHITECTURE.md       Request flow and the Chain of Responsibility pattern
  SECURITY.md           Security rules
  STRUCTURE.md          Source tree and where new code goes
  NAMING.md             Naming rules for variables, functions, classes and files
  GLOSSARY.md           Business terms and their names in the code
  adr/                  Technical decisions and their reasons
  tasks/                Records of big tasks: scenario, testing, acceptance
infra/                  Dockerfile, compose (PostgreSQL, SeaweedFS), deploy guide
```

## Two workflows

|         | Small task (`/small-task`)        | Big task (`/big-task`)                                                      |
| ------- | --------------------------------- | --------------------------------------------------------------------------- |
| When    | Bug fix, wording, minor UI change | New feature, database change, permission change                             |
| Steps   | Fix, write a test, check, report  | Scenario, **approval**, code, independent testing, acceptance, **approval** |
| Records | One line in `PROGRESS.md`         | One folder in `docs/tasks/`                                                 |

Work touching sign-in, permissions, real data or servers is always a big task, even for a few lines.

## Hard rules

Enforced by tooling:

1. No edits to `.env`, no loosening of lint or TypeScript configuration, no skipped tests.
2. No force push, no `git reset --hard`, no `git add .`, no commits by Claude on `main`, no commands that wipe data.
3. Claude cannot end its turn while type or lint errors remain.

Written in CLAUDE.md, for Claude to follow:

4. One branch `claude/<task-name>` per task.
5. Deploy only when the project owner asks for it in that session.
6. User files are stored over S3 (SeaweedFS), never in the database.
7. Every permission is checked on the server and has a test.
8. SOLID code, with no abstraction layer before it is needed.
9. Everything in the repository is in English.
10. Report clearly what was checked and what was not.

## Choices worth noting

- **Hooks live at the project root**, so a session opened there is protected.
- **Hooks are written in Node rather than bash**, so they behave the same on Windows and Mac.
- **No SSH access is granted in advance** in `settings.json`. It has to be asked for every time.
- **Few records.** A big task has four files in `docs/tasks/`, a feature has one file in `docs/features/`.

## Steps

1. (Done) Core: `CLAUDE.md`, `.claude/`, `docs/`.
2. (Done) Code for the chosen stack, with a tested sample feature from the web down to the database.
3. (Done) Commands to create a project from the template and to remove the sample feature.
4. Build one small feature from start to finish, then fix whatever gets in the way.
