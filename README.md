# AnkSutra

A free Indian numerology calculator in English and Hindi. Next.js App Router, built into plain files with [vinext](https://github.com/cloudflare/vinext) and served by Cloudflare. No code runs on the server.

- [SPEC.md](SPEC.md): what Phase 1 covers. "Agreed changes" at the top overrides the rest.
- [POC.md](POC.md): Cloudflare measurements and workarounds.
- [lib/numerology/README.md](lib/numerology/README.md): how each number is calculated.

## Run it

Needs Node 24 (`nvm use`).

```sh
npm install
npm run dev        # development server
npm run build      # production build
npm run start      # serve the build locally, as Cloudflare does
npm run deploy     # build and publish (needs `npx wrangler login` once)
```

## Check it

```sh
npm test           # engine tests; fails below 100% coverage
npm run test:e2e   # browser tests, using your installed Chrome (set E2E_PORT if 4173 is busy)
npm run lint
npm run typecheck
```

## Meaning pages

The text is in `content/meanings/en/`, one file per number. `npm test` checks that every page is complete and that no sentence is used on two pages. Birth-date totals, example names and percentages are worked out by the calculator's engine in `lib/number-facts.ts`.

To add Hindi, create `content/meanings/hi/` with the same files and add it to `CONTENT` in `content/meanings/index.ts`. The pages, links and sitemap follow from that. When both languages exist, also add `languageAlternates` to `meaningMetadata` and the sitemap.

## How it is served

- `npm run build` writes every page to `dist/client`. `scripts/finish-export.mjs` adds the sitemap, `robots.txt` and the 404 page.
- `public/_headers` sets response headers, and keeps the free `workers.dev` address out of search results.
- A profile is worked out in the browser. Its details are after the `#` in the address, which browsers never send.

**When the domain is bought:** change the address in `lib/site.ts`, add the domain to `cloudflare/wrangler.jsonc`, and deploy.
