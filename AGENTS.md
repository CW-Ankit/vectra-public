# AGENTS.md - Vectra Development Guide

## Project Overview
Vectra is a monorepo managed with `pnpm` workspaces.

## Architecture
- **Apps**:
  - `apps/web`: Next.js application.
  - `apps/desktop`: Desktop application.
  - `apps/mobile`: Mobile application.
- **Packages**:
  - Most packages are scoped under `@vectra/` (e.g., `@vectra/auth`, `@vectra/db`, `@vectra/ui`, `@vectra/utils`).
  - `packages/types` is a special case and is not scoped.

## Developer Commands
### Root Commands
- `pnpm dev`: Runs all applications and packages in development mode.
- `pnpm build`: Builds all applications and packages.
- `pnpm dev:web`: Starts the web application development server.
- `pnpm build:web`: Builds the web application.

### App-Specific Commands (run from root)
- `pnpm --filter web lint`: Runs ESLint on the web application.

## Conventions
- **Internal Dependencies**: Use `workspace:*` for dependencies between apps and packages within the monorepo.
- **Naming**: New packages should be scoped with `@vectra/`.
