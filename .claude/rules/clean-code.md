# Clean code (whole repo)

**The simplest code that satisfies the business rule and that someone else understands on first read.** Between clever and obvious, obvious wins.

## Simplicity (KISS · YAGNI)

- Solve today's case. Do not add parameters, layers or config "just in case".
- Prefer functions over classes when there is no state to keep.
- One function does one thing. If its name needs "and" (`validateAndSave`), it is two functions.
- Keep functions short. If one goes past ~30 lines or 2 nesting levels, split it or use early returns.
- No dead or commented-out code. Git keeps history.
- Create nothing ahead of time: no "coming soon" pages, empty folders or unused helpers.

## DRY with judgment

- A business rule lives in **one place**. Examples: price per currency, availability, WhatsApp message, puppy age.
- For non-business duplication, use the rule of three: extract at the third copy.
- Before creating a helper, search `shared/` (or today `lib/utils/`).
- No magic numbers or strings. Use named constants (`MAX_UPLOAD_MB`, `WHATSAPP_PHONE`). Site-wide values (base URL, phone, pixel IDs, social links) live in one config module.

## Naming

- Names say what something is or does, with no abbreviations: `availablePuppies`, not `ap`.
- Booleans read as questions: `isAvailable`, `hasMedia`, `canEdit`.
- Functions start with a verb: `formatPrice`, `buildWhatsAppUrl`.
- Use the domain vocabulary: puppy, category, media, parent (father/mother), available.
- File names are kebab-case: `rate-limit.ts`, `puppy-card.tsx`.
- Tests live in a `__tests__` folder next to the code they test, named `<module>.test.ts`.

## Language

- **All code in English:** identifiers, comments, logs, error codes, dictionary keys, test names, commits and PR titles.
- Spanish appears only in user-facing text, inside the dictionaries.

## Comments

- Keep them to a minimum; good names explain the code.
- Short section markers are fine when a block has several parts: lowercase, no period, 1–3 words (`// data`, `// handlers`, `// render`).
- Otherwise, add one line only when the **why** is not obvious.

## TypeScript

- `strict`, no `any`. Use `unknown` and validate it.
- Use `type` for props and data, with no `I` prefix or `Interface` suffix.
- Use unions for states: `type Gender = 'male' | 'female'`.
- Give exported functions typed parameters and return types.
- Utilities are pure exported functions, not classes with static methods.

## Errors

- Server actions return `{ ok: true, data } | { ok: false, code }`.
- Error `code`s are English snake_case and are translated in the dictionaries (`errors.<code>`).
- Never leak stack traces or Prisma errors to the client. Log on the server instead.

## Done checklist

- Can something be deleted and everything still works? Delete it.
- Does the logic already exist elsewhere? Reuse it.
- Would a new teammate understand the file without asking?
- Do `lint`, `typecheck`, `format:check` and `build` pass?
