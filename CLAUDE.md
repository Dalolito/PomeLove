# PomeLove

Public catalog site for **POMELOVE KOREA**, a Pomeranian breeder in Medellín, Colombia, live at https://pomeloves.com. Visitors browse available puppies and contact the breeder over WhatsApp. The site makes no sales of its own; **a WhatsApp contact is the conversion**. A private admin panel manages puppies, categories and media.

The goals right now:

1. Security (admin auth, protected server actions).
2. SEO, discoverability by AI assistants, ads tracking and analytics.
3. Refactor to the feature structure below.
4. Visual redesign, mobile first.
5. Documentation.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (`strict`)
- Tailwind CSS v4
- Prisma 6 + MySQL
- Cloudinary for puppy media
- i18n: `es` (default) and `en`, using JSON dictionaries in `src/dictionaries/`
- Hosting: Railway (app service + MySQL service). Migrations run on start (`prisma migrate deploy`).
- Tracking: Google Ads tag, Meta Pixel. GA4 is not set up yet.
- Node 22 (`.nvmrc`)

There is no separate backend. Next.js is the whole app: server components read data with Prisma and server actions handle writes.

## Commands

```bash
npm run dev            # http://localhost:3000
npm run lint
npm run typecheck
npm run format:check
npm run build
npm run test           # vitest
npm run db:migrate     # apply migrations (db:* scripts read .env.local via dotenv-cli)
npm run db:seed        # seed local data
npm run admin:hash -- '<password>'  # bcrypt hash for ADMIN_PASSWORD_HASH
```

Local database: `docker compose up -d mysql`. Then set `DATABASE_URL` in `.env.local` (see `.env.example`).

## Structure

### Today: layer based

```
src/
  app/[locale]/(public|admin|auth)/  routes
  actions/                           server actions
  application/useCases/              use case classes
  domain/                            entities + repository interfaces
  infrastructure/                    Prisma repositories + DI wiring
  components/                        UI grouped by area
  hooks/  lib/  dictionaries/
```

### Target: feature based

The code migrates to this structure **gradually, one feature per PR**:

```
src/
  app/        routes only: compose the page, no logic, no Prisma
  features/   puppies, categories, catalog, about, contact, admin-auth, media, seo, analytics
  shared/     db client, i18n, ui components, config (site.ts), utils
```

Boundaries are `app → features → shared`:

- A feature never imports from another feature.
- `shared` never imports from `features` or `app`.
- Use `@/` imports only, never `../`.
- No barrel `index.ts` files.

Inside a feature, create only what is needed:

```
features/puppies/
  components/   one component per file
  queries.ts    server-only reads (import 'server-only'), use Prisma
  actions.ts    'use server' writes
  schemas.ts    zod input validation
  types.ts  constants.ts  utils.ts
```

Use-case classes and repository interfaces are **not** recreated in the new structure. Plain functions in `queries.ts` and `actions.ts` replace them (KISS).

## Rules that must never be broken

1. **Every mutating server action calls `requireAdmin()` first.** Server actions are public HTTP endpoints. Page middleware does not protect them.
2. **Validate every action input with zod** before touching Prisma or Cloudinary.
3. **No secrets in code or in committed files.** Read them from env, and keep `.env.example` up to date. Never add fallback values for keys.
4. **No visible text in code.** All visible text lives in both `es` and `en` dictionaries, with the same keys.
5. **Every public page has correct metadata:**
   - title, description and canonical for **its own** URL
   - hreflang `es`/`en`/`x-default`
   - Open Graph image
   - `<html lang>` matches the locale
6. **Internal navigation uses `<Link>`**, never `router.push` for plain navigation, so crawlers can follow it.
7. **Tracking goes through one module** (`features/analytics`). Do not call `gtag`/`fbq` directly from components.
8. Server Components by default. `'use client'` only in leaf components that need state, effects or browser events. It never goes in `page.tsx` or `layout.tsx`.
9. Images use `next/image`. Videos and heavy media live in Cloudinary, not in `public/`.
10. Never run `prisma migrate reset`, `db:reset` or destructive SQL against a non-local database.
11. **Never remove the session check in the admin layout** (`app/[locale]/(admin)/admin/layout.tsx`). The middleware lets server action POSTs through without a session, so that check is what protects the admin pages.

## How we work

- Detailed rules: `.claude/rules/clean-code.md`, `.claude/rules/frontend.md`, `.claude/rules/seo-analytics.md`.
- Git flow: `docs/git-workflow.md`. Workflow summary:
  1. `main` is production (Railway auto-deploys every push). `develop` is the integration branch.
  2. One task = one branch **from `develop`** = one PR **into `develop`**. Never commit to `main` or `develop` directly.
  3. A release is a PR `develop → main`, opened only when the user asks.
  4. Use plan mode for multi-module changes.
  5. Ask before each commit.
  6. Run `lint`, `typecheck`, `format:check` and `build` before pushing, and show the output.
  7. Open the PR with the template and never merge.
- Code, commits, PR titles: English. PR descriptions: Spanish.
