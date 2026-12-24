# 0003. No hardcoded values

- Date: 2026-12-24
- Status: Approved

## Context

The project owner requires the web and the API to use constants instead of hardcoded values.

## Options

1. Write it as a rule and rely on Claude to follow it.
2. Enforce it with `@typescript-eslint/no-magic-numbers`. It covers numbers only, and lets numbers inside objects through by default.
3. Enforce it with a small lint rule of our own in `eslint.config.js`, covering numbers, paths, URLs and compared text.

## Decision

Option 3. It adds no package.

## Consequences

- The project maintains about 80 lines of lint code.
- Text written in several places is not caught and is reviewed at acceptance.
