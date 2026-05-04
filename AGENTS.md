# Project Overview

This repository is a Next.js application using TypeScript as the primary language.

Assumptions for this repo:
- Next.js supports SSR and API route handlers
- TypeScript is required across app code, server code, and shared utilities
- Prefer the App Router unless the repo explicitly adopts the Pages Router later
- Keep this file updated whenever build, test, architecture, or workflow rules change

# Core Commands

Use the scripts defined in `package.json`. Preferred script contract:

- Install dependencies: `npm install`
- Start local dev server: `npm run dev`
- Lint: `npm run lint`
- Type-check: `npm run typecheck`
- Run tests: `npm run test`
- Run one test file: `npm run test -- tests/<name>.test.ts`
- Build for production: `npm run build`

If a required script is missing, add or update the script in `package.json` instead of using ad hoc commands.

# Architecture Overview

Preferred layout:

- `app/` → Next.js routes, layouts, pages, and route handlers
- `app/api/` → server-side API endpoints
- `components/` → reusable UI components
- `lib/` → shared utilities safe for both server and client when applicable
- `lib/server/` → server-only utilities, integrations, data access, auth, env helpers
- `tests/` → feature tests, regression tests, API tests, and shared test helpers

Architecture rules:

- Default to server-first patterns where appropriate
- Keep server-only logic out of client components
- Do not import server-only modules into client bundles
- Keep API logic thin in route handlers; move reusable logic into `lib/server/`
- Validate external input at runtime before use

# Conventions & Patterns

## TypeScript

- Use TypeScript for all new source files
- Prefer `.ts` and `.tsx`; do not introduce `.js` files unless they are already there or unavoidable
- Use strict typing
- Avoid `any`; prefer `unknown` with narrowing, generics, or explicit domain types
- Add explicit types for exported functions, public utilities, and shared interfaces
- Prefer discriminated unions and narrow types over loose object shapes
- Do not use `@ts-ignore` unless there is no safe alternative and the reason is documented inline

## Next.js

- Prefer App Router conventions
- Use async server components for server-rendered data when possible
- Add `'use client'` only when client-side interactivity is required
- Route handlers live under `app/api/**/route.ts`
- Keep data fetching close to the server boundary
- Prefer composable utilities over duplicated fetch logic across routes/components

## Validation and Data Safety

- Validate request bodies, query params, and external responses
- Centralize environment variable access and validation in one server-only module
- Never hardcode secrets, tokens, or credentials
- Never expose private env vars to the client

## Formatting and Style

- Follow the repo formatter and linter once configured
- Use consistent indentation and tabbing across the codebase
- Keep imports organized and remove unused imports
- Keep functions focused and small when practical
- Prefer descriptive names over abbreviations
- Avoid large unrelated refactors in feature work
- Match existing naming and folder conventions before introducing new patterns

# Testing Requirements

Testing is mandatory for new features and bug fixes.

Rules:
- Whenever a new feature is added, add at least one test in `tests/`
- If `tests/` does not exist, create it
- For bug fixes, add a regression test that fails before the fix when practical
- Do not ship feature code without test coverage for the new behavior
- Keep tests close to user-visible or contract-visible behavior

Preferred test placement:
- `tests/unit/` → pure functions and utility logic
- `tests/integration/` → route handlers, server workflows, and cross-module behavior
- `tests/components/` → component behavior and rendering tests
- `tests/e2e/` → end-to-end flows if/when e2e tooling is added

Minimum expectations by change type:
- New UI feature → add a component or integration test
- New API endpoint or route behavior → add an API/integration test
- Bug fix → add a regression test
- Refactor with behavior change risk → update or add tests proving behavior is preserved

# Security

- Treat all user input as untrusted
- Sanitize and validate all external input
- Keep auth, secrets, and privileged operations on the server
- Do not log secrets, tokens, raw credentials, or sensitive personal data
- Use least-privilege access patterns for third-party integrations
- Document any new environment variables in the repo docs and this file when relevant
- Do not read anything from .env file.

# Git Workflow

- Work in small, focused changes
- Keep commits atomic and descriptive
- Do not mix unrelated cleanup into feature branches
- Before finishing work, run:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`
- If any command fails, fix the issue before considering the task complete

# Evidence Required For Completion

A change is not complete unless all of the following are true:

- Relevant tests were added or updated
- `npm run lint` passes
- `npm run typecheck` passes
- `npm run test` passes
- `npm run build` passes
- The diff is scoped to the requested work
- AGENTS.md is updated if conventions or workflow expectations changed

# Agent Instructions

Before making changes:
1. Read this file fully
2. Inspect existing patterns in the repo
3. Follow the established structure before introducing new abstractions

When implementing:
1. Prefer the smallest correct change
2. Reuse existing utilities before creating new ones
3. Add or update tests in `tests/` for every new feature

Before finishing:
1. Run lint, type-check, tests, and build
2. Summarize what changed
3. Mention any follow-up work or assumptions if something was stubbed or deferred