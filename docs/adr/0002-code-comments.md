# 0002. Mandatory comments for classes and functions

- Date: 2026-12-23
- Status: Approved

## Context

The project owner requires every class and function to have a comment stating its purpose, parameters and result.

## Options

1. Write it as a rule and rely on Claude to follow it.
2. Write it as a rule and enforce it in lint with `eslint-plugin-jsdoc`.

## Decision

Option 2, because the requirement is mandatory. Comments follow TSDoc.

## Consequences

- One more package, used only in development and absent from the production build.
- Even very short functions need a comment, so the code gets longer.
