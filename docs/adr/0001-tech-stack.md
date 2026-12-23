# 0001. Technology stack

- Date: 2026-12-23
- Status: Approved

## Context

New projects need a common base, so Claude works consistently and existing code can be reused.

## Options

1. React, NestJS and PostgreSQL in one pnpm repository.
2. Rules and workflows only, without code.
3. Plain Node without frameworks.

## Decision

Option 1.

## Consequences

- A new project has a working web app, api and database right away.
- The package versions of the template need updating over time.
- The template has no sign-in or permissions yet. Each project chooses its approach and records it in an ADR.
