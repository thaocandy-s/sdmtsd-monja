# Repository Guidelines

## Project Structure & Module Organization

This pnpm/Turborepo workspace contains two Next.js 15 applications: `apps/web` is the
multilingual customer site (port 3000), and `apps/admin` is the management interface (port
3002). Route handlers, pages, and route-specific components live under each app's `src/app`;
reusable app code belongs in `src/shared` or `src/lib`. Shared workspace modules are in
`packages/`: `ui`, `types`, `utils`, `db`, and `config`. Prisma schema, migrations, and seed
scripts live in `prisma/`. Static assets belong in each app's `public/` directory.

## Build, Test, and Development Commands

Use Node.js 22+ and pnpm 11.8.0.

- `pnpm install` installs all workspace dependencies and Husky hooks.
- `pnpm dev` starts both applications through Turbo; use
  `pnpm --filter @resto-hub/web dev` to run one app.
- `pnpm build` creates production builds for all packages and apps.
- `pnpm lint` and `pnpm typecheck` run repository-wide static checks.
- `pnpm format` applies Prettier to supported source and documentation files.
- `pnpm --filter @resto-hub/admin test:media` runs the current Node test suite.
- `pnpm db:generate`, `pnpm db:migrate`, and `pnpm db:seed` manage Prisma locally.

## Coding Style & Naming Conventions

Write TypeScript and React functional components. Prettier enforces 2-space indentation,
double quotes, semicolons, trailing ES5 commas, and a 100-character line width. Use PascalCase
for components (`DrinkCard.tsx`), camelCase for functions and hooks (`useDebouncedValue`), and
lowercase route directories. Keep route-only UI in an adjacent `_components/` directory and
promote broadly reused code to `shared` or a workspace package. Run formatting and type checks
before committing.

## Testing Guidelines

Tests use the built-in `node:test` runner and strict assertions. Name files `*.test.ts` beside
the code they cover. Add focused tests for changed utilities and server-side behavior,
including success and failure paths. There is no enforced coverage threshold; prioritize
regression coverage for the behavior being changed.

## Commit & Pull Request Guidelines

Commits follow Conventional Commits, enforced by commitlint. Use short, imperative subjects
such as `feat: add image lightbox` or `fix: preserve media cleanup retry`. Pull requests should
explain the user-visible impact, list verification commands, link relevant issues, and include
screenshots for web or admin UI changes. Call out schema migrations and new environment
variables explicitly.

## Security & Configuration

Copy `.env.example` to `.env`; never commit secrets or production credentials. Validate Prisma
migrations against a development database, and keep Supabase service-role and JWT secrets on
the server only.
