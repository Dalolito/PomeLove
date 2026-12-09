---
paths:
  - 'src/app/**'
  - 'src/features/seo/**'
  - 'src/shared/analytics/**'
  - 'src/lib/utils/metadataUtils.ts'
  - 'src/lib/utils/analyticsUtils.ts'
  - 'src/shared/i18n/messages/**'
---

# SEO, AI discoverability and analytics

The business lives on people finding it: through Google, Google/Meta ads, and AI assistants recommending it. Treat these rules as functional requirements.

## Metadata (every public page)

- Build metadata with `generateMetadata` and the locale:
  - a unique `title` and `description` per page and per puppy
  - `alternates.canonical` set to **that page's own URL**
  - `alternates.languages` with `es`, `en` and `x-default`
- Open Graph and Twitter use a real 1200×630 image. Puppy pages use the puppy's main photo.
- `<html lang>` matches the route locale.
- One `<h1>` per page.
- Every image has a descriptive alt text from the dictionary or the data (puppy name, breed, color).

## Crawling

- `sitemap.ts` lists every public page in both locales, **including each available puppy**, with `lastModified` from `updatedAt`.
- `robots.ts` points to the real sitemap URL. It disallows `/*/admin`, `/*/admin-login` and `/api`.
- Admin and login pages have `robots: { index: false }`.
- A sold or unavailable puppy keeps its URL alive with a clear state. Do not return a 404 for a puppy that was indexed.

## Structured data (JSON-LD)

- Site wide: `Organization` + `LocalBusiness`/`PetStore`, with name, logo, phone, city, `areaServed` and `sameAs` (Instagram, Facebook, WhatsApp). The values come from the site config, written once.
- Puppy detail: `Product` with `Offer` (`price`, `priceCurrency`, `availability`), `image` and `brand`.
- Use `BreadcrumbList` on catalog and detail pages, and `FAQPage` on the FAQ.
- Validate with the Rich Results Test before merging changes to schemas.

## AI assistants

- Keep `public/llms.txt` up to date: who the business is, location, breeds, how to buy, contact and key URLs.
- Write factual, quotable content: direct answers to real questions ("how much does a Pomeranian cost in Medellín", "what is a Korean Pomeranian"), stated as consistent facts.
- Name, phone, city and numbers (years of experience, puppies delivered) must be **identical** everywhere.

## Analytics and ads

- A single tracking module (`shared/analytics`) wraps `gtag`/`fbq`. Components call typed functions such as `trackWhatsAppClick({ puppyId, source })`, never `window.gtag`.
- Load tags with `next/script` (`afterInteractive`), not raw `<script>` tags in `<head>`.
- Use GA4 for analytics (via GTM, or gtag with the GA4 ID) next to the Google Ads tag and the Meta Pixel. IDs come from env vars.
- Use the GA4 recommended event names:
  - `view_item` (puppy detail)
  - `view_item_list` (catalog)
  - `select_item` (card click)
  - `generate_lead` (WhatsApp/phone click), which is also the Ads and Meta `Contact` conversion
  - `search`
  - `filter`
- Keep UTM parameters on links in ads and social bios. Never put personal data in URLs or events.
- New tracking must be checked in GA4 DebugView or Tag Assistant before merging.
