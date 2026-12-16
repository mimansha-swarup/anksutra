# AnkSutra — Phase 1 spec

Dec 16, 2026 · @Mimansha

## Agreed changes (16 Dec 2026)

These override the text below where they differ.

1. **The calculator form uses GET, not POST.** It submits to `/[locale]/report?n=&d=&s=`, which works without JavaScript and gives a shareable URL.
2. **Report URLs hold personal data (name and date of birth).** Report responses send `Referrer-Policy: no-referrer` and `Cache-Control: private, no-store`. Query strings on `/report` must be stripped before any analytics is added.
3. **`robots.txt` does not block `/report`.** A crawler has to fetch the page to see `noindex`. `/api/` is blocked except `/api/og/`, so link previews work.
4. **API route handlers are written by Mimansha**, with Claude coaching and reviewing. Everything else is built by Claude.
5. **The JavaScript budget for SEO pages is 160 KB gzip, not 70 KB.** An empty page in this setup is already about 144 KB. Review it against the Lighthouse score after the first deploy.
6. **Life Path is removed; Bhagyank is the main number.** They are the same sum, but Bhagyank always goes down to 1–9. Showing both confused people. `/life-path-number/[n]` became `/bhagyank/[n]` with 9 pages. 11, 22 and 33 are kept only for name numbers, Soul Urge and Personality.
7. **The site is static files, with no server code.** The free plan's 10 ms CPU limit can't render these pages (see POC.md). The report is worked out in the browser, from details after `#` in its address, and share cards are drawn in the browser, so `/api/og` is gone. Anything below about SSR, ISR, edge caching or route handlers no longer applies, including the GET form and response headers in changes 1 to 3.

## Goals and scope

**Name:** AnkSutra ("ank" = number, "sutra" = formula). Repo: `anksutra`. Domain: anksutra.com or anksutra.in, whichever is free (check availability, Instagram handle and trademark before buying). Tagline idea: "Your numbers, decoded."

Phase 1 ships a fast, free, shareable numerology calculator with programmatic SEO pages on Cloudflare Workers, in 2–3 weeks, for about ₹1,000/year (domain only).

The app has three goals:

1. **Traffic:** rank for long-tail Indian numerology searches (Moolank, Bhagyank, name number, Lo Shu grid) and spread through share cards.
2. **Portfolio:** show senior frontend work — rendering strategy, performance, OG image generation, i18n, accessibility.
3. **Cloudflare POC:** prove Next.js SSR/ISR on Workers using the same patterns as the Slikk site, and record measurements for an internal comparison with AWS Amplify.

**In scope:** calculator, number profile, step-by-step working, Chaldean/Pythagorean toggle, Personal Year, share cards, SEO meaning pages, compatibility pages, Hindi + English, PWA.

**Out of scope (Phase 2+):** auth, saved profiles, database, payments, paid PDF reports, daily notifications, analytics experiments.

**Product stance:** all content is framed as entertainment and self-reflection. No advice on money, health or marriage, and no paid "name correction". A short "Is this real?" page explains the Barnum effect.

## Tech stack and hosting

The app is Next.js (App Router) + TypeScript, deployed to Cloudflare Workers with vinext, which Cloudflare recommends for new Next.js apps on Workers ([docs](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)).

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js App Router, TypeScript strict | Same router as Slikk for POC parity |
| Hosting | Cloudflare Workers via vinext | Run `npx vinext check` before first deploy; fall back to `@opennextjs/cloudflare` if a feature is unsupported |
| Styling | Tailwind CSS + CSS variables for theming | Dark mode by default suits the theme |
| Animation | Framer Motion (`motion`) | Only on the calculator and result pages; lazy-loaded |
| Share images | `next/og` (`ImageResponse`) route handlers | Verify it runs on Workers early; fallback is Satori + resvg-wasm |
| i18n | `next-intl` with `/en` and `/hi` route segments | Devanagari font subset loaded only on `/hi` |
| Content | Typed JSON/TS files in the repo | No database in Phase 1 |
| Analytics | Cloudflare Web Analytics (free, cookieless) | PostHog arrives in Phase 3 |
| Testing | Vitest (engine), Playwright (smoke + share flow) |  |
| CI/CD | GitHub → Cloudflare Workers Builds, preview per PR |  |

**Cost:** Workers free plan + domain (\~₹1,000/year). Cloudflare's free plan allows commercial use, so Phase 2 payments don't force a plan change; confirm limits against current pricing before launch.

**Known risk:** Node.js middleware (Next.js 15.2+) is not yet supported on Workers. Use edge-compatible middleware only.

## Routes and pages

Phase 1 has about 10 interactive routes and roughly 500 generated SEO pages per language. Every route lives under `/[locale]` (`en`, `hi`); `/` redirects by `Accept-Language`.

| Route | Purpose | Rendering | Approx. pages |
| --- | --- | --- | --- |
| `/` | Home: hero calculator (name + DOB), links to meanings | SSG | 1 |
| `/report?n=&d=&s=` | Full number profile with step-by-step working | SSR (dynamic params), `noindex` | — |
| `/bhagyank/[n]` | Meaning of Bhagyank 1–9 | SSG | 9 |
| `/moolank/[n]` | Meaning of Moolank 1–9 | SSG | 9 |
| `/name-number/[n]` | Meaning of name / destiny number | SSG | 12 |
| `/compatibility/[a]-and-[b]` | Number pair compatibility | SSG | 78 |
| `/birthday/[month]/[day]` | "Born on 15 August" page: Moolank, traits, famous dates | ISR (revalidate 7 days) | 366 |
| `/lo-shu-grid` | Lo Shu grid calculator + explainer | SSG | 1 |
| `/lucky-number-today` | Daily universal number for today | ISR (revalidate 1 hour, keyed by IST date) | 1 |
| `/personal-year` | Personal Year finder and the nine-year cycle | SSG shell + client calc | 1 |
| `/personal-year/[n]` | What Personal Year 1–9 means | SSG | 9 |
| `/compatibility` | Two-person checker | SSG shell + client calc | 1 |
| `/name-checker` | Compare spelling variants side by side | SSG shell + client calc | 1 |
| `/about-numerology` | How it works + "Is this real?" (Barnum effect) | SSG | 1 |
| `/api/og/[type]` | Share and OG images | Edge route handler, cached | — |
| `/sitemap.xml`, `/robots.txt` | SEO plumbing | Generated at build | — |

**Result URLs stay shareable without storing data:** the report encodes inputs in query params (`n` = name, `d` = YYYY-MM-DD, `s` = system). Report pages are `noindex` so personal names never get indexed.

**Phase 1.5 (only once the core ranks):** `/names/[name]` pages for the top \~2,000 Indian first names, ISR on demand.

## Calculation engine

All maths lives in one pure, framework-free module (`lib/numerology/`) that runs on server and client and is 100% unit-tested. Every function returns the result **and** its steps, so the UI can animate the working.

**Reduction:** add digits repeatedly until one digit remains. Keep master numbers 11, 22, 33 for name numbers; always reduce to 1–9 for Moolank and Bhagyank (Indian convention). Return the compound number too (e.g. 38/11/2).

| Number | Input | Rule |
| --- | --- | --- |
| Moolank (Psychic) | Day of birth | reduce(day) to 1–9 |
| Bhagyank | Full DOB | sum all digits of DDMMYYYY, reduce to 1–9 |
| Name / Destiny | Full name | sum letter values, reduce |
| Soul Urge | Vowels A E I O U | sum vowel values, reduce (Y treated as consonant) |
| Personality | Consonants | sum consonant values, reduce |
| Personal Year | Day + month + current year | reduce(digits of DD + MM + YYYY) |
| Lo Shu grid | DOB digits (zeros dropped) + Moolank + Bhagyank | count each digit 1–9 into the 4-9-2 / 3-5-7 / 8-1-6 grid |

**Letter maps:**

| Value | Chaldean (default) | Pythagorean |
| --- | --- | --- |
| 1 | A I J Q Y | A J S |
| 2 | B K R | B K T |
| 3 | C G L S | C L U |
| 4 | D M T | D M V |
| 5 | E H N X | E N W |
| 6 | U V W | F O X |
| 7 | O Z | G P Y |
| 8 | F P | H Q Z |
| 9 | — | I R |

**Input handling:** uppercase, strip accents, ignore spaces, dots and digits in names. Hindi input is transliterated to Latin first (show the transliteration so users can fix it). Validate dates; reject the future.

**Golden test cases (Vitest):**

- DOB 15-08-1995 → digit sum 38 → 11 → Bhagyank 2, Moolank 6.
- Personal Year for that DOB in 2026 → 1+5+0+8+2+0+2+6 = 24 → 6.
- Name "RAM" → Chaldean 2+1+4 = 7; Pythagorean 9+1+4 = 14 → 5.
- Name with spaces, lowercase, dots ("r. am") gives the same result as "RAM".
- 29 → 11 is kept as master for a name number; 29 → 2 for Moolank.

Conventions vary between numerologists. Record each choice in `lib/numerology/README.md` and show it on `/about-numerology`.

## Content data model

Meanings live as typed TypeScript content files, one per number and locale, validated with Zod at build time so a missing translation fails the build.

```ts
// content/meanings/{locale}/{number}.ts
type NumberMeaning = {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22 | 33;
  planet: string;              // e.g. "Sun" for 1 (Chaldean/Indian association)
  keywords: string[];          // 3–5 words for the share card
  summary: string;             // 1–2 sentences, used in cards and meta description
  strengths: string[];
  challenges: string[];
  careers: string[];
  luckyDays: string[];
  luckyColours: string[];
  compatibleWith: number[];
  body: Record<"bhagyank" | "moolank" | "nameNumber" | "personalYear", string>; // markdown per context
  faq: { q: string; a: string }[]; // feeds FAQPage JSON-LD
};

// content/compatibility/{locale}.ts
type Pair = { a: number; b: number; score: number; summary: string; friendship: string; love: string; work: string };

// content/birthdays/{locale}.ts — optional per-date extras; the rest is computed
type BirthdayExtra = { month: number; day: number; note?: string };
```

**Writing content:** draft English with Claude, then edit by hand so every page reads differently (thin, near-duplicate pages hurt SEO). Hindi is translated and reviewed by a native reader, not machine-only.

**Size:** 12 numbers × 4 contexts + 78 pairs ≈ 130 content units per language, about 40–60k words in English.

## UI and UX features

The core loop is: enter name + DOB → watch the working → see the profile → share the card → a friend opens the link and calculates their own.

- **Calculator form:** two fields (full name, DOB), system toggle (Chaldean default), works without JavaScript (form posts to `/report`), then enhances. Native date input on mobile.
- **Step-by-step working:** each digit sum animates in sequence (15-08-1995 → 38 → 11). Respects `prefers-reduced-motion` by showing all steps at once. A "Skip" button jumps to the result.
- **Profile page:** a card per number (Bhagyank, Moolank, Name, Soul Urge, Personality, Personal Year), each linking to its SEO meaning page. Lo Shu grid rendered as an accessible 3×3 table with missing numbers highlighted.
- **Share cards:** 1080×1920 (Instagram story) and 1200×630 (OG/WhatsApp) images from `/api/og`, showing first name, the main number and 3 keywords. Native Web Share API on mobile, with download and copy-link fallbacks. The shared link opens a "Calculate yours" landing, not the sharer's personal report.
- **Compatibility checker:** two name + DOB pairs give a score and friendship / love / work breakdown, with its own share card ("Aarav & Riya: 82%").
- **Name spelling explorer:** add up to 4 spellings and compare their numbers side by side.
- **Language switch:** English / हिन्दी toggle in the header that keeps the current page.
- **PWA:** manifest, icons and an offline shell; the calculator works offline because the engine runs client-side.
- **Theme:** dark, cosmic-but-clean look; one accent colour; system fonts for Latin text and a subset Noto Sans Devanagari for Hindi.
- **Trust:** a one-line "For entertainment" note under every result and a link to "Is this real?".

## SEO and rendering strategy

Every indexable page is static or ISR HTML served from Cloudflare's edge cache; only the personal report is rendered per request, and it is `noindex`.

**Rendering rules**

- SSG for anything with a finite parameter set (`generateStaticParams` for numbers, pairs, personal years).
- ISR for pages whose content changes with time (`/lucky-number-today`) or has many params (`/birthday/[month]/[day]`).
- SSR only for `/report` and `/api/og`; cache OG images by URL with long `Cache-Control`.
- Client components only where there is interaction (form, animation, share). Everything else is a Server Component.

**Target keywords (India)**

| Page family | Example query |
| --- | --- |
| Home / calculator | numerology calculator by date of birth, name numerology calculator |
| `/moolank/[n]` | moolank 5, moolank 5 ki visheshta |
| `/bhagyank/[n]` | bhagyank 3, destiny number 3 meaning |
| `/compatibility/[a]-and-[b]` | moolank 3 and 6 compatibility |
| `/lo-shu-grid` | lo shu grid calculator |
| `/lucky-number-today` | today lucky number |
| `/birthday/[month]/[day]` | born on 15 august numerology |

**On-page checklist (every page)**

- [ ] Unique `<title>` and meta description from content (`generateMetadata`).
- [ ] One H1 matching the main query; H2s for strengths, challenges, careers, FAQ.
- [ ] JSON-LD: `WebSite` + `SearchAction` on home, `FAQPage` on meaning pages, `BreadcrumbList` everywhere.
- [ ] `hreflang` pairs for `en-IN` / `hi-IN` and a canonical URL.
- [ ] Internal links: each meaning page links to its compatibility pairs, related numbers and the calculator.
- [ ] OG image per page from `/api/og`.
- [ ] Sitemap index split by page family; submitted in Google Search Console and Bing Webmaster Tools.
- [ ] `robots.txt` allows everything except `/report` and `/api`.

## Performance, accessibility and POC metrics

The budget is a Lighthouse score of 95+ in all four categories on a throttled mid-range Android, measured on the deployed site, not localhost.

| Metric | Target | How it's measured |
| --- | --- | --- |
| LCP (mobile, 4G) | < 1.8 s | Lighthouse CI on each PR + Cloudflare Web Analytics |
| INP | < 150 ms | Web Analytics field data |
| CLS | < 0.05 | Lighthouse CI |
| JS on SEO pages | < 70 KB gzip | build output check in CI |
| JS on calculator page | < 120 KB gzip | build output check in CI |
| Accessibility | WCAG 2.2 AA | axe in Playwright, keyboard-only and screen-reader pass |

**Cloudflare POC log:** record these in a `POC.md` in the repo as you go, so the Slikk comparison writes itself.

- [ ] `vinext check` result and any features that needed workarounds.
- [ ] TTFB from India (p50/p95) for an SSG page, an ISR page and the SSR `/report`, cold and warm.
- [ ] Edge cache hit rate after one week.
- [ ] Build time and deploy time per change.
- [ ] ISR revalidation behaviour: does a stale page refresh correctly after the window?
- [ ] `next/image` via Cloudflare Images: setup steps, cost per 1,000 transformations, quality.
- [ ] Middleware: what worked at the edge, what didn't.
- [ ] Monthly cost at current traffic, and projected cost at 10× and 100×.
- [ ] Developer experience notes: logs, debugging, local dev parity, preview deploys.

## Project structure, milestones and kickoff

**Folder structure**

```
app/
  [locale]/
    page.tsx                      # home + calculator
    report/page.tsx               # SSR profile (noindex)
    bhagyank/[n]/page.tsx
    moolank/[n]/page.tsx
    name-number/[n]/page.tsx
    personal-year/[n]/page.tsx
    compatibility/page.tsx
    compatibility/[pair]/page.tsx
    birthday/[month]/[day]/page.tsx
    lo-shu-grid/page.tsx
    lucky-number-today/page.tsx
    name-checker/page.tsx
    about-numerology/page.tsx
  api/og/[type]/route.tsx
  sitemap.ts  robots.ts  manifest.ts
lib/numerology/                   # pure engine + tests + README of conventions
content/                          # meanings, compatibility, birthdays (en, hi)
components/                       # ui/, calculator/, share/, seo/
messages/                         # next-intl UI strings
e2e/                              # Playwright
POC.md                            # Cloudflare measurements
```

**Milestones (about 3 weeks of evenings)**

1. **Day 1–2:** scaffold Next.js + vinext, deploy "hello world" to Workers, CI with preview deploys. Start `POC.md`.
2. **Day 3–5:** calculation engine with full test suite; calculator form and `/report` with step animation.
3. **Day 6–8:** content model, English meanings for 1–9 + masters; SSG meaning pages with metadata and JSON-LD.
4. **Day 9–10:** `/api/og` share cards, Web Share flow, compatibility checker and pair pages.
5. **Day 11–12:** Lo Shu grid, Personal Year, lucky number today (ISR), birthday pages.
6. **Day 13–15:** Hindi locale, PWA, accessibility pass, Lighthouse CI budgets.
7. **Day 16:** domain, Search Console, sitemap submission, launch post on Instagram and LinkedIn.

**Kickoff prompt for Claude Code** (paste in an empty folder):

```markdown
Read SPEC.md (this document, exported as Markdown). The project is AnkSutra (repo and package name: anksutra). Build Milestone 1 and 2 only.

1. Scaffold a Next.js App Router + TypeScript (strict) + Tailwind project configured for
   Cloudflare Workers with vinext. Run `npx vinext check` and report anything unsupported.
2. Add next-intl with /en and /hi segments and a placeholder home page.
3. Implement lib/numerology/ exactly as the "Calculation engine" section describes:
   pure functions returning { value, compound, steps }, Chaldean and Pythagorean maps,
   master-number rules, input normalisation. Write Vitest tests for every golden case.
4. Build the calculator form (works without JS, posts to /[locale]/report) and the SSR
   report page with the step-by-step animation (Framer Motion, respects reduced motion).
5. Add GitHub Actions: typecheck, lint, test, build. Create POC.md with the checklist
   from the spec.
Ask before adding any dependency not named in the spec. Commit after each step.
```

Export this doc as Markdown and save it as `SPEC.md` in the repo root so Claude Code can read it.
