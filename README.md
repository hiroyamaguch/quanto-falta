<h3 align="center">
  Work Timer
</h3>

<p align="center">A simple countdown to track how much time you have left at work.</p>

<p align="center">
  <img alt="GitHub language count" src="https://img.shields.io/github/languages/count/hiroyamaguch/quanto-falta?color=04D361">

  <a href="https://hiroyamaguch.vercel.app/">
    <img alt="Made by Pedro Yamaguchi" src="https://img.shields.io/badge/made%20by-Pedro%20Yamaguchi-04D361">
  </a>
</p>

## :memo: About Project
Work Timer calculates how much time you have left in your workday. Check it out at: https://quanto-falta.vercel.app/

## :wrench: Local setup

```bash
bun install
bunx vercel link        # links the folder to the Vercel project (creates .vercel/)
bunx vercel env pull    # downloads env vars into .env.local
bun dev
```

Other scripts: `bun run build`, `bun run lint` and `bun run check` (Biome with auto-fix).

### Vercel Toolbar — `No project info found`

If `bun dev` prints `[vercel-toolbar] No project info found. Make sure you run vc link in your project directory.`, the folder is not linked to the Vercel project. Run `bunx vercel link` again.

Since `@vercel/toolbar` 0.2.7 the toolbar reads `.vercel/repo.json` (the format written by `vercel link`), so the old workaround of creating `.vercel/project.json` by hand is no longer needed.

### Bun runtime on Vercel

On Vercel the functions run on the Bun runtime, enabled by `bunVersion` in `vercel.json`. The build (`next build`) still runs on Node.

Under Bun, `@sentry/nextjs` loads `@sentry/bun`, so that package must stay installed and on the same version as `@sentry/nextjs`. Without it the build fails with `Cannot find module '@sentry/bun'`.

### Sentry source maps

If `.env.sentry-build-plugin` (with a `SENTRY_AUTH_TOKEN`) is present, `bun run build` creates a release in Sentry and uploads source maps, even locally. Remove or rename the file if you don't want local builds to talk to Sentry.

The `.vercel/` folder and the `.env*.local` and `.env.sentry-build-plugin` files are gitignored and should not be committed.
