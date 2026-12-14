# PomeLove design

The source of truth for how the public site looks and behaves. `CLAUDE.md` rules win over this file; this file wins over any skill's taste.

The approved mockups live in the claude.ai canvas "PomeLove — direcciones de rediseño", page "Dirección C · páginas" (home, catalog, puppy detail and about, phone and desktop). Ask the user for a screenshot when a detail is not written here.

## 1. Principles

1. **Trust first.** The visitor is deciding whether to send money to a breeder they found online. Every screen shows real puppies, real facts and one clear way to talk to a person.
2. **The conversion is a WhatsApp contact.** WhatsApp is the main action everywhere. Every WhatsApp link goes through `shared/analytics` (`trackLead`), as today.
3. **Photographs lead.** Real photos of the puppies, square, large, never covered with text.
4. **Only confirmed content.** All copy comes from the dictionaries. Never invent figures, quotes, reviews or claims. The years of experience (10+ vs 15+) and the number of countries (15+ vs 14+) are not confirmed yet: keep what the dictionaries say until the owner decides.
5. **Mobile first.** Design at 390 px, check at 320 px, then widen.
6. **Calm and warm, not cute.** Flat colours, one accent, no gradients, no emojis, no decorative animation.

## 2. Tokens

### Colours

Every text pair passes WCAG AA (4.5:1); every control border passes 3:1. Measured ratios are in brackets.

| Token (`@theme`)         | Value                                                             | Use                                                                                        |
| ------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `--color-ground`         | `#FFF7F0`                                                         | page background                                                                            |
| `--color-surface`        | `#F6E6D8`                                                         | gender/age band, highlighted sections, menu button                                         |
| `--color-card`           | `#FFFFFF`                                                         | cards and form fields                                                                      |
| `--color-line`           | `#EADACB`                                                         | card borders and dividers (decorative only)                                                |
| `--color-line-strong`    | `#D4B79F`                                                         | divider inside the gender/age band                                                         |
| `--color-control`        | `#9C8A7E`                                                         | borders of inputs, selects and unselected filter chips (3.3:1 on white)                    |
| `--color-ink`            | `#3A2A22`                                                         | main text (12.9:1 on ground); dark contact band background                                 |
| `--color-muted`          | `#6B574B`                                                         | secondary text: descriptions, category (6.4:1 on ground, 5.6:1 on surface)                 |
| `--color-accent`         | `#A84A22`                                                         | primary buttons, WhatsApp bar, "KOREA" in the logo (white on it 5.7:1)                     |
| `--color-accent-hover`   | `#8E3C1A`                                                         | primary button hover                                                                       |
| `--color-link`           | `#9A4220`                                                         | text links (6.2:1 on ground)                                                               |
| `--color-link-hover`     | `#7C3418`                                                         | text link hover                                                                            |
| `--color-available`      | `#1F6B42`                                                         | "Disponible" status text (6.5:1 on white)                                                  |
| `--color-available-dot`  | `#2E8B57`                                                         | "Disponible" dot                                                                           |
| `--color-adopted-dot`    | `#9C8A7E`                                                         | "Con una familia" dot (text uses `muted`)                                                  |
| `--color-on-dark`        | `#FFF7F0`                                                         | text and buttons on the dark band                                                          |
| `--color-on-dark-muted`  | `#E6D6C8`                                                         | secondary text on the dark band (9.7:1)                                                    |
| `--color-facebook`       | `#3B5998`                                                         | Facebook button only (white on it 6.8:1; the official `#1877F2` gives 4.23:1 and fails AA) |
| `--color-facebook-hover` | `#2D4373`                                                         | Facebook button hover                                                                      |
| `--shadow-card`          | `0 1px 2px rgb(58 42 34 / 0.06), 0 6px 18px rgb(58 42 34 / 0.05)` | card shadow, always with a `1px` `line` border                                             |

No other colours. The Facebook pair is the only exception to the palette and is used only on the Facebook button. Never violet, never pink/blue coding for gender.

### Typography

Load both with `next/font/google` (self-hosted, `display: 'swap'`), latin subset only, and expose them as CSS variables.

| Role                       | Font                | Weights       |
| -------------------------- | ------------------- | ------------- |
| Display (`--font-display`) | Bricolage Grotesque | 600, 700      |
| Body (`--font-sans`)       | DM Sans             | 400, 500, 700 |

| Style                      | Phone                                 | Desktop                 | Notes                              |
| -------------------------- | ------------------------------------- | ----------------------- | ---------------------------------- |
| Page title (h1)            | 34–40 px / 1.02, display 700, -0.02em | 64–76 px / 1.0, -0.03em | `text-wrap: balance`               |
| Section title (h2)         | 26–28 px / 1.1, display 700           | 40–48 px / 1.05         | `text-wrap: balance`               |
| Card title (h3)            | 20 px, display 700                    | 26 px                   |                                    |
| Lead paragraph             | 16 px                                 | 19–20 px                | `muted`                            |
| Body                       | 16 px / 1.5                           | 17 px / 1.55            | never below 16 px for reading text |
| Small labels               | 13–14 px, 700                         | same                    | status, "desde", field labels only |
| Big location line (footer) | 40 px                                 | 88 px                   | display 700                        |

Prices use `font-variant-numeric: tabular-nums`.

### Shape, space, shadow

- Radius: pill `999px` (buttons, chips), card `18px` phone / `24px` desktop, large image `20px` phone / `28px` desktop, small image `14px`, field `14px`.
- Container: `max-width: 1240px`, side padding `16px` phone / `32px` desktop.
- Vertical rhythm between sections: `40px` phone / `80–88px` desktop.
- Card shadow: `--shadow-card` (`shadow-card`), plus a `1px` `line` border.
- Touch targets: at least `44px` tall; primary buttons `52–58px`.

### Focus and motion

- Focus: `:focus-visible` ring `2px` `accent`, offset `2px`. Never `outline: none` without it. The sticky bar must not cover the focused element (`scroll-padding-bottom`).
- Hover: linked card lifts `2px`; its photo zooms to `1.03` inside its frame; primary button darkens to `accent-hover`; buttons press to `scale(0.98)`.
- Transitions list their properties (`transform, background-color, box-shadow`), `150–200ms ease-out`. Never `transition: all`.
- `prefers-reduced-motion: reduce` turns all of it off.
- No fade-in on scroll, no parallax, no auto-advancing carousels.

## 3. Tailwind v4 theme

Goes in `src/app/globals.css`. Delete the old utilities there (`fade-in-up`, `hover-scale`, `animate-float`, `.test-tailwind`, the custom `line-clamp-2`).

```css
@import 'tailwindcss';

@theme {
  --color-ground: #fff7f0;
  --color-surface: #f6e6d8;
  --color-card: #ffffff;
  --color-line: #eadacb;
  --color-line-strong: #d4b79f;
  --color-control: #9c8a7e;
  --color-ink: #3a2a22;
  --color-muted: #6b574b;
  --color-accent: #a84a22;
  --color-accent-hover: #8e3c1a;
  --color-link: #9a4220;
  --color-link-hover: #7c3418;
  --color-available: #1f6b42;
  --color-available-dot: #2e8b57;
  --color-adopted-dot: #9c8a7e;
  --color-on-dark: #fff7f0;
  --color-on-dark-muted: #e6d6c8;
  --color-facebook: #3b5998;
  --color-facebook-hover: #2d4373;

  --font-display: var(--font-bricolage), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif;

  --radius-card: 1.5rem;
  --radius-image: 1.75rem;

  --shadow-card:
    0 1px 2px rgb(58 42 34 / 0.06), 0 6px 18px rgb(58 42 34 / 0.05);
}
```

## 4. Components

Shared visual pieces live in `src/shared/components/ui/` (one per file, kebab-case). Puppy-specific pieces live in `src/features/puppies/components/`.

### Icons

One `icon.tsx` (or one file per icon) with inline stroke SVGs: `currentColor`, `stroke-width` 2, `aria-hidden="true"`. Needed: menu, close, WhatsApp chat bubble, male, female, calendar, check, chevron-down, filter, arrow-right, play. **No emojis and no PNG icons** (delete `public/icons/*.png` once unused).

### Button

| Variant   | Look                                                 | Use                                                                    |
| --------- | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| `primary` | pill, `accent` background, white text 700            | the one main action of a screen (WhatsApp, "Buscar un peludo")         |
| `outline` | pill, `2px ink` border, ink text                     | secondary action below a list ("Ver Todas las Mascotas Disponibles →") |
| `on-dark` | pill, `on-dark` background, ink text                 | the action inside the dark contact band                                |
| text link | `link` colour, 700, arrow `→` when it goes somewhere | "Sobre nosotros →", "Ver cachorros disponibles →"                      |

Navigation is a `<Link>` styled as a button; actions are `<button>`. At most two actions in a hero: one primary and one text link.

### Logo and header

- Logo: the square `public/logo-2.png` (white background; not `logo.png`, which has a black background and social icons baked in), not cropped to a circle, at 40 px phone / 48 px desktop, followed by a two-line wordmark: "PomeLove" (display 700, 20–22 px, `ink`) and "KOREA" below (11 px, 700, `letter-spacing: 0.24em`, `accent`). The wordmark has `translate="no"`. Serve the logo at its display size (today it is a 500×500 PNG).
- Phone header: logo left, a 44 px round menu button right (`surface` background, `aria-label`, `aria-expanded`). The menu opens full screen.
- Desktop header: logo left; nav right with pill links "Inicio", "Buscar un peludo", "Sobre nosotros", "Preguntas frecuentes" (the current page gets the `surface` background and `aria-current="page"`), then the language link.

### WhatsApp sticky bar (phone only)

Fixed to the bottom, `ground` background, `line` top border, padding `12px 16px` plus `env(safe-area-inset-bottom)`. One full-width primary pill with the WhatsApp icon. Text: "WhatsApp: +57 300 443 9574" on general pages, "Preguntar sobre este peludo" on the puppy detail. Hidden from `md` up. Add bottom padding to the page so the footer is never covered. Each public page renders its own bar (the layout only keeps the bottom padding), so the detail can ask about its puppy: a new public page must render one too.

### Footer

A `surface` band from edge to edge; the content sits in the 1240 px container.

- **Desktop (from md):** three columns aligned to the top (`pt-14`). The logo column takes the spare room; the other two keep their width.
  1. The site logo (the same as the header), then `header.subtitle` and `footer.location` on two `muted` lines.
  2. The four navigation links in a vertical list: `ink`, medium weight, 44 px tall, no accent colour (underline on hover).
  3. The primary WhatsApp button and, below it, the Facebook button, both the same width.
- **Bottom row:** `mt-10`, a `line` top border, `py-5`, 14 px `muted`. "© {year} POMELOVE KOREA. Todos los derechos reservados." on the left and the language switch (the header's) on the right.
- **Phone:** everything centred and stacked: logo; one line "subtitle · location"; the links in two columns; the Facebook button; the ©. No WhatsApp button (the sticky bar is there) and no language switch (it is in the menu).

### Puppy card

The card is an `<article>` with a stretched link: the puppy name is the `<Link>` to the detail page, and its `::after` (`absolute inset-0`) covers the whole card, so a tap anywhere opens the detail. The only thing above it is the WhatsApp button (`relative z-10`). The card keeps its hover (lift and photo zoom). With `:has()` the card draws the focus ring of the name link around the whole card (`has-[h3_a:focus-visible]`), as when the card was one link; without `:has()` the link keeps its own ring.

Structure, top to bottom, all centered:

1. Photo: square (`aspect-ratio: 1`), edge to edge at the top of the card, `object-fit: cover`, `next/image` with `sizes`.
2. Status: 8 px dot + 12 px bold text, "Disponible" (`available`) or "Con una familia" (`muted`, grey dot).
3. Name: h3, display 700, 17 px phone / 21 px desktop, line height 1.15, `text-balance`. Status and name share one row of the subgrid (the header).
4. **Gender and age band**, the most prominent block after the photo:
   - **Desktop:** one band across the whole card width, `surface` background with no top or bottom border, split in two equal halves by a `1px line-strong` vertical divider. Left: gender icon + "Macho"/"Hembra"; right: calendar icon + age, each icon above its text. 15 px semibold (600), `text-balance`, 56 px tall.
   - **Phone:** two full-width rows stacked inside the band: gender on top, age below, separated by a `1px line-strong` horizontal divider. 14 px semibold, 40 px each.
   - The icons are `accent`; gender uses the same colour for both, only the icon changes. The text label is always there. The detail page band takes the same weight and icon colour.
5. Category: `muted`, 12.5 px phone / 14 px desktop, may wrap to several lines (see "Long category names").
6. Price on one line, pinned to the bottom (`margin-top: auto`) above a `line` divider: "desde" (12 px, `muted`) and the formatted price (15 px phone / 18 px desktop, 700), in a wrapping flex aligned on the baseline.
7. **WhatsApp button, on every card**, below the price and as wide as the content (the card padding on each side): pill (`rounded-full`), `border-2 border-accent`, `accent` text, bold, at least 44 px tall (`min-h-11`), the chat icon, `surface` background on hover. It reads "Preguntar" on the phone and "Preguntar por WhatsApp" from md, and its `aria-label` names the puppy ("Preguntar por WhatsApp por {name}"). It uses `WhatsAppLink` with the puppy name as the lead label and the same message as the detail page (`buildPuppyWhatsAppUrl`), so it counts as the same conversion. On adopted puppies it asks about similar ones, like the detail page.

**Rows aligned with subgrid.** The grid defines the rows: each card spans six (photo, header, band, category, price, WhatsApp button) with `grid-row: span 6` and `grid-template-rows: subgrid`, through the `<li>` and the `<article>`, with no row gap inside the card. Each part takes the height of the tallest one in its row, so a two-line name or a long age never pushes the band, the category or the price out of line, and no text is cut. The grid has no row gap (it would fall between the six rows of each card): the bottom padding of each `<li>` separates the card rows. Without subgrid (`@supports`, Safari < 16) the card is a flex column as before.

### Long category names

Category names are free text from the admin and can be long with no spaces, for example `merle(choco/black/blue/Lila/naranja) o sable mini 100% coreano`. They must never overflow:

- One helper, `addBreakOpportunities(text)`, in one place, returns React nodes with `<wbr />` after every `/` and `(`. Do not use `dangerouslySetInnerHTML`. The database keeps the original text.
- The category element has `overflow-wrap: anywhere` (Tailwind `break-words` is not enough for this case) and its flex parent has `min-width: 0`.
- Never truncate the category with an ellipsis on the card; the card grows instead.
- Test with the string above at 320 px wide.

### Price

One `formatPrice(amount, currency, locale)` in one place (today there are four different copies), built on `Intl.NumberFormat`. COP output: `$ 8.000.000 COP`.

### Puppy grid

- Phone: `grid-template-columns: repeat(2, minmax(0, 1fr))`, gap `10px`, side padding `12px`.
- Tablet and desktop: `repeat(auto-fill, minmax(230px, 1fr))`, gap `24px`; four columns at 1240 px.
- Home shows 4 available puppies; the catalog shows all.

### Catalog filters

- Desktop: one white bar above the grid (24 px radius, `line` border), centered: "Filtrar por", the "Categorías" and "Género" selects, the "Disponibilidad" chips and "Limpiar filtros".
- Phone: the availability chips ("Disponibles", "Con una familia", "Todas"), then a full-width "Filtrar por" button that opens the other filters.
- Chips: 44 px pills; selected = `ink` background with `on-dark` text and `aria-pressed`/`aria-current`; unselected = white with a `control` border.
- The filter state lives in the URL query (shareable, back button works).
- The results line uses the dictionary text ("solo quedan {count} peludos disponibles"), centered.

### Stats

A two-column (phone) or four-column (desktop) grid. Each stat: a `line` top border, the number in display 700 (32–48 px), the label below in `muted`. The numbers live in one constant shared by home and about.

### Video player

One player for every video (`shared/media/components/cloudinary-video.tsx` and `video-player.tsx`), on about and in the puppy gallery.

- **Before the first tap:** the poster (the first frame, a jpg) with a play button. No `<video>` is in the page, so nothing of the video loads.
- **Playing:** no native `controls` (the videos have no audio). One big round play/pause button in the centre (`on-dark` background, `ink` icon, 56 px). It shows while paused or ended; while playing it shows for a moment after a tap and fades (`opacity`, 200 ms, off with reduced motion). A tap anywhere on the video pauses or resumes. While the video waits for data the button shows a spinner and a screen reader hears "Cargando video".
- **Full screen:** a double tap (phone) or double click (desktop) on the video opens it, and another one closes it. The second tap undoes the pause or play of the first, so the first tap never waits. From `md` with a fine pointer there is also a 44 px expand button in the top right corner; the phone has none. The container goes full screen (`requestFullscreen`); on the iPhone, which has no element full screen, the video uses its native one (`webkitEnterFullscreen`). In full screen the video is `object-contain` on `ink`.
- **Accessibility:** the play/pause button is a `<button>` whose `aria-label` follows the state ("Reproducir video" / "Pausar video"); it takes the focus when the video starts. Texts in `media.video`.
- **Cloudinary:** videos are H.264 mp4 and posters jpg, one url per width (`buildCloudinaryVideoUrl`, `buildCloudinaryVideoPosterUrl`). Never `f_auto` on videos: it makes one transformation per browser, generated on the first visit. Admin uploads pre-generate the gallery ones (eager); a video added another way must be pre-generated by hand.

### Photo viewer

A tap or click on a photo opens it large (`shared/media/components/photo-viewer*.tsx`).

- A modal `<dialog>` over the whole screen, not the Fullscreen API (the iPhone has none for images). `ink` background, the photo `object-contain`, the counter "3 / 10" top left, a 44 px close button (X) top right. The page behind does not scroll.
- Phone: swipe (a horizontal scroll snap track, no gesture library). Desktop (`md`): 44 px arrows at the sides and ←/→. Esc closes (native); the focus goes back to the photo that was tapped.
- Each photo is a `<button>` (`aria-label` "Ver foto en grande: {alt}", `cursor-zoom-in`) around its image, which keeps its alt.
- One viewer per group, and it pages only through the photos of its group, never videos: about (hero, clients and breeding mosaics), home (hero and client strip) and the puppy detail (the gallery photos). A `PhotoViewerGroup` client component wraps the server-rendered photos; each `PhotoViewerTrigger` finds its photo by `src`.
- The large photos load only when the viewer opens: Cloudinary at 1600 px (`PHOTO_VIEWER_IMAGE_WIDTH`), `public/media` with `next/image` and `sizes="100vw"`. None is `priority`.

### Other pieces

- **Dark contact band:** `ink` background, 20/28 px radius, `on-dark` text, one `on-dark` button. One per page.
- **Surface section:** `surface` background, same radius, for one highlighted section (breeding).
- **Check list:** accent check icon + text, 8–10 px gap.
- **Numbered process:** 32–36 px `ink` circles with the number in `on-dark`, title in bold, description in `muted`.
- **Timeline (about):** rows with a `line` top border, the year in display 700 (56 px wide column) and the text.
- **Country list:** white pills with a `line` border, plain names, no flags.
- **Breadcrumb:** 14 px, `muted`, `<Link>`s separated by "/", last item with `aria-current="page"`.

## 5. Pages

Text in brackets is the dictionary key or content source.

### Home

1. Hero. A photo mosaic: the main photo (`carousel-2/img-1`, `object-top`, the only `priority` image) on two rows, with a client photo above a breeding photo beside it. Phone: above the text, about 300 px tall, columns `2fr 1fr`, 8 px gap, 20 px radius on the main photo and 14 px on the small ones. Desktop: text left, the mosaic right, about 560 px tall, columns `1.35fr 1fr`, 14 px gap, 28 px radius on the main photo and 20 px on the small ones. h1 [`header.subtitle`], lead [`about.experience.subtitle`], primary "Buscar un peludo" + text link "Sobre nosotros →".
2. Stats (four).
3. "Clientes felices con sus cachorros" [`about.happyClients.photosTitle`, `about.happyClients.subtitle`] with a text link "Sobre nosotros →" (to the right of the title on desktop, below the photos on the phone). Desktop: six client photos in one row (3:4, 16 px radius, 12 px gap). Phone: a sideways strip of eight 150 px photos with scroll snap and no visible scrollbar, reaching the screen edge; it is a focusable region labelled by the title. All lazy. The client photos and their alts live in one list (`shared/config/client-photos.ts`, `clientPhotos.*`).
4. "Disponibles ahora" [`home.available_now`] + description, centered; grid of 4 cards; centered outline button [`home.viewAllPuppies`].
5. Dark contact band [`home.contactTitle`, `home.contactDescription`], WhatsApp button and "Síguenos en Facebook" as a text link.
6. Footer.

### Catalog ("Buscar un peludo")

1. Centered h1 [`catalog.title`] and subtitle.
2. Filters (see above) and the results line.
3. Grid with every puppy.
4. Footer.

### Puppy detail

1. Breadcrumb.
2. Gallery: square main photo; four thumbnails below (selected one with a 3 px `accent` outline, videos with a play icon over a dark scrim). Thumbnails are `<button>`s with `aria-label`. A tap on the main photo opens the photo viewer on it; a video plays in the video player.
3. Summary block, centered. Phone: below the gallery. Desktop: right column beside the gallery.
   - status, name (h1);
   - the gender/age band (desktop style, split in two, on both sizes here);
   - the category;
   - the description in a `card` box with a `line` border (16/20 px padding): a small bold title [`puppyDetail.description`] and the text left-aligned in `muted`, keeping line breaks. Past 280 characters or six lines it folds to six lines with a native `<details>` toggle, "Leer más" / "Leer menos" [`puppyDetail.readMore`, `puppyDetail.readLess`]; the fold needs `:has()`, and without it the whole text shows with no toggle. No description, no box;
   - "desde" + price (30 px display);
   - the primary WhatsApp button [`buttons.ask_about_puppy`], or [`buttons.ask_about_similar`] when the puppy is not available;
   - "← Volver al catálogo".
4. "Linaje de los Padres": two square photos, "Padre" and "Madre" (these two words move into the dictionaries).
5. Dark contact band with location, phone and Facebook.
6. Footer.

The old "Información Básica" box is removed: everything in it is already in the summary block.

### About ("Sobre nosotros")

Keep every current section and text, in this order: hero with the timeline under the lead (the title "Más de 10 Años de Experiencia" appears once), "Más de 100 Cachorros Vendidos" with stats and the client photos ("Clientes felices con sus cachorros"), "Crianza en Entorno Familiar" on a surface section, "Certificaciones Internacionales" with the badges as a check list and "La Diferencia POMELOVE KOREA" in a white box, "Exportadores de Pomeranias" with the numbered process and the country pills, then the dark band with [`about.exports.cta`] and "Conoce nuestros cachorros". Client photos are static (no carousel): a mosaic of ten photos from the shared list, without the hero photo. Desktop: 5 columns, rows of about 200 px, `grid-auto-flow: dense`, 12 px gap; one 2×2, one tall 1×2, one wide 2×1 and the rest 1×1, three full rows. Phone: 2 columns with the same large, tall and wide photos and one more tall one, so there are no holes. 16 px radius, `object-cover`, lazy, `sizes` per shape. The about media moves to Cloudinary separately.

### FAQ

Not mocked. Same header, footer and type scale; the questions as an accessible disclosure list (`<details>`/`<summary>`) on `card`, then the dark contact band.

### Admin

Out of scope for the first redesign PRs. It keeps working as it is; later it takes the tokens and the shared button and field components.

## 6. Copy

- Text only from `es.json`/`en.json`. A new string goes in both with the same key.
- Remove emojis from strings (for example the 🐕 in `about.exports.cta.title`).
- Some strings use Title Case ("Encuentra tu Compañero Perfecto"). Spanish uses sentence case; change them only when the user approves.
- "Síguenos en Facebook" still links to a personal profile until the business profile exists.

## 7. Checks for every UI PR

- Run the `web-design-guidelines` skill on the changed files.
- Look at the page at 320, 390, 768 and 1440 px.
- Test a puppy with the long category above and one with a long age ("1 año y 3 meses").
- Keyboard: Tab reaches every link and button with a visible ring; the sticky bar does not cover it.
- Lighthouse mobile before and after; compare with the baseline in the project notes.
- Before/after screenshots (phone and desktop) in the PR.
