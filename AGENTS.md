# GeoDispatch — Agent Guide

## Workflow

- Per issue: create a Gitflow-style branch from `master` named `feature/<issue-number>-<kebab-description>`, work there, then open a PR for review. Do not push directly to master.
- On each PR, the verification gate is: `pnpm run typecheck && pnpm run lint && pnpm run test` (all three must pass).
- Commit messages follow conventional commits (`feat:`, `fix:`, `test:`, `chore:`, etc.).

## Monorepo Commands

| Scope | Command |
|-------|---------|
| All packages (parallel) | `pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test` |
| Single package | `pnpm --filter @geodispatch/<name> <script>` |
| Format | `pnpm format` (Prettier) |

Real commands per package:
- **API**: `pnpm --filter @geodispatch/api dev` (runs `tsx watch src/main.ts`)
- **Frontend**: `pnpm --filter @geodispatch/frontend dev` (runs `vite` on port 5173, proxies `/api` to `:3000`)
- **Shared**: types only, no dev server

## Architecture

```
@geodispatch/frontend  (Vite + React 19, port 5173)
  → /api proxied to →  @geodispatch/api  (NestJS 11, port 3000)
                          → PostgreSQL + PostGIS
                          → Go service (services/route-optimizer/)
```

- `packages/shared/` holds types consumed by both api and frontend (must `composite: true` in tsconfig).
- `packages/api/` uses decorators (`emitDecoratorMetadata`, `experimentalDecorators`).
- `packages/frontend/` uses `allowImportingTsExtensions: true` (Vite template convention).
- `services/route-optimizer/` is a standalone Go module, not in the pnpm workspace.

## Conventions

- Single quotes, semicolons, trailing commas, 100 char width (enforced by Prettier).
- `@geodispatch/shared` workspace dependency is `"workspace:*"` in both api and frontend.
- ESLint flat config (`eslint.config.js`), one per package.
- TypeScript project references: shared is referenced by api and frontend via `references` in tsconfig.

## pnpm Quirks

- `pnpm-workspace.yaml` has `allowBuilds` for `@nestjs/core` and `esbuild` — if these fail, run `pnpm approve-builds <name>`.
- `pnpm install` may warn about ignored build scripts on first install; approve them as above.
