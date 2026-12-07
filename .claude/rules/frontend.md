---
paths:
  - 'src/**'
---

# Frontend rules (Next.js App Router)

## Server and Client Components

- Server Component by default. Use `'use client'` only for state, effects, browser events or browser APIs.
- Never put `'use client'` in `page.tsx` or `layout.tsx`. Push interactivity down to leaves: the button is client, the card is not.
- When a Client Component wraps static content, it receives that content as `children` from the server.
- Use `next/dynamic` for heavy pieces that are not visible on load, such as carousels below the fold and video players.
- No `useMemo`/`useCallback` by habit, only for a measured problem.
- Do not use `useEffect` to fetch data or to copy props into state.

## Data

- **Reads:** server components call `queries.ts` functions directly (`import 'server-only'`). Never call Prisma from a component or a page.
- **Writes:** server actions in the feature's `actions.ts`. Each action follows this order:
  1. `await requireAdmin()` (all admin actions)
  2. `schema.safeParse(input)` with zod
  3. the Prisma/Cloudinary call
  4. `revalidatePath` / `revalidateTag`
  5. return `{ ok, data | code }`
- Public pages are statically generated or ISR where possible (`revalidate`), not dynamic on every request.

## Components

- Files in `kebab-case.tsx`, components in `PascalCase`, one exported component per file.
- Split a file that passes ~150 lines or does two things.
- Prefer composition over boolean props: `<Card><CardHeader/></Card>`, not `<Card showHeader compact/>`.
- Use a fixed order inside a component, with section comments when there are several blocks:
  1. imports
  2. props type
  3. `// data`
  4. `// state`
  5. `// derived`
  6. `// handlers`
  7. `// effects`
  8. `// render` (early returns first)

## Styles

- **Tailwind only.** No loose CSS and no `style={{}}`, except for dynamic values.
- **Theme tokens** are defined once in `globals.css` with `@theme`: brand colors, radii, shadows and fonts. Never write raw hex values or ad-hoc gradients in components.
- Mobile first: base classes target the phone, then `sm:`/`md:`/`lg:`. Tap targets are at least 44px.
- Do not block zoom (`maximumScale`).
- shadcn/ui is allowed in `shared/components/ui` once the redesign starts. Wrap its components; do not edit them. Install only what you use.
- Icons: one icon library, imported one by one. No emojis as UI icons.

## i18n

- No visible text in code. Use the `es.json` and `en.json` dictionaries, which always have the same keys.
- Keys are English camelCase, grouped by feature: `puppies.card.askOnWhatsApp`.
- Put variables in the dictionary text (`{name}`); never build sentences by concatenating strings.
- Format dates, numbers and prices with `Intl`, using the locale (COP for `es`, USD for `en`).
- **URLs keep the `/es` and `/en` prefix.** This differs from the general guide on purpose: it is needed for SEO and hreflang.
- Never show a state with color alone; always add its translated label (available / reserved).

## Imports

- Use the `@/` alias, never `../`, and no barrel files.
- Order imports: react/next, third-party, `@/shared`, `@/features`, `@/app`.
