@AGENTS.md

# Project notes

Work Timer ("quanto falta"): a Next.js App Router app that calculates how much time is left in the workday. Source lives in `src/` (`app/`, `components/`, `utils/`, `validators/`); the `@/*` alias points to `src/*`.

## Tooling

- Package manager is Bun (`bun.lock`). Use `bun add` / `bun update`, never npm, yarn or pnpm.
- `typescript` is pinned to an exact version on purpose, so `bun update` does not bump it. Change it by hand in `package.json`.
- Biome is the linter and formatter, scoped to `src/**` (`biome.json`): single quotes, no semicolons, no trailing commas, 2 spaces, 100 columns. Run `bun run check` to fix, `bun run lint` to check.
- Unit tests use `bun test` (`*.test.ts` next to the code they cover). Validate changes with `bun run test`, `bun run lint` and `bun run build` (the build also type-checks).
- `tsconfig.json` sets `"types": ["bun"]`: TypeScript 7 no longer loads `@types/*` automatically, and the tests need `bun:test`.
- Style with Tailwind classes from the `@theme` tokens in `globals.css` (`bg-surface`, `text-muted`, `border-border`, ...), not inline `style`. Buttons use `src/components/Button.tsx`.

## Deployment (Vercel)

- Functions run on the Bun runtime, set by `bunVersion` in `vercel.json`. The build itself (`next build`) runs on Node.
- `@sentry/nextjs` loads `@sentry/bun` when running under Bun. Keep `@sentry/bun` installed and on the same version as `@sentry/nextjs`; without it the build fails with `Cannot find module '@sentry/bun'`.
- To test a change on Vercel, use a preview deploy (`vercel deploy`), not `--prod`.
- Feature flags use the Flags SDK with the Vercel adapter (`src/flags.ts`).

## Commits

Conventional prefixes: `feat:`, `fix:`, `chore:`, `docs:`, `style:`, `refactor:`.
