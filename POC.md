# Cloudflare POC log

Measurements for the Slikk comparison with AWS Amplify. Sections before "First deploy" come from a local production build running in the Workers runtime (`vite preview`).

## Checklist

- [x] `vinext check` result and any features that needed workarounds.
- [ ] TTFB from India (p50/p95) for an SSG page, an ISR page and the SSR `/report`, cold and warm.
- [ ] Edge cache hit rate after one week.
- [ ] Build time and deploy time per change. (Build time below; deploy time still to do.)
- [ ] ISR revalidation behaviour: does a stale page refresh correctly after the window?
- [ ] `next/image` via Cloudflare Images: setup steps, cost per 1,000 transformations, quality.
- [ ] Middleware: what worked at the edge, what didn't. (Local results below.)
- [ ] Monthly cost at current traffic, and projected cost at 10× and 100×.
- [ ] Developer experience notes: logs, debugging, local dev parity, preview deploys.

## Findings, 16 Dec 2026

Versions: vinext 1.4.9, Next.js 16.5.2, React 19.3.1, Vite 8.4.4, Node 24.

### vinext check

100% compatible, with nothing unsupported. The check is a static scan, so it doesn't cover the points below.

### JavaScript is over budget

| Page | Budget (gzip) | JavaScript | Fonts |
| --- | --- | --- | --- |
| Home (calculator) | 120 KB | 160 KB | 71 KB in English, 191 KB in Hindi |
| Meaning pages | 160 KB (was 70 KB) | 160 KB | 71 KB |
| Report | none set | 162 KB | same as home |

The report's Bhagyank reveal is CSS only. An earlier version used Motion, which added about 36 KB.

Almost all of the home page's JavaScript is React and the vinext client runtime; the calculator and engine are under 10 KB. A bare scaffold page built to about 144 KB, so the original 70 KB budget for SEO pages can't be met with this setup, however little code a page has. It was raised to 160 KB for Milestone 3, which the meaning pages only just meet. Review it against the Lighthouse score after the first deploy.

### Build time

2.8 s for a full production build on a Mac, with 3 routes. Nothing is prerendered at build time.

### Middleware

`proxy.ts` with next-intl works in the local Workers runtime: `/` redirects by `Accept-Language`, and paths without a language get one. Two next-intl defaults are turned off:

- The locale cookie, because a `Set-Cookie` header would stop pages being cached at the edge.
- The `Link` header, because it repeats the full URL, which on `/report` includes a name and birth date. `hreflang` goes in page metadata in Milestone 3.

### Caching

- Uses the Workers Cache adapter: it supports ISR and needs no KV namespace.
- **To check after the first deploy:** `/en` answers `Cache-Control: no-store` and `x-vinext-cache: MISS` on every local request, even with `force-static`. The adapter strips its edge policy from the outer response, so this may only be how local preview behaves. Until a deployed page shows a cache hit, treat edge caching as unproven.

### Setup notes

- vinext needs Node 22+, and Vitest doesn't support Node 25, so the project uses Node 24.
- On Node 20, `npm pack vinext` silently picked version 0.0.7, whose docs are badly out of date.
- `createNextIntlPlugin` isn't needed: vinext finds `i18n/request.ts` by itself.
- TypeScript is held at 6.0 because typescript-eslint doesn't support 7 yet.
- `npm audit` reports a moderate issue in `fflate`, reached through vinext's OG image library. It affects unzipping malformed archives, which this app doesn't do. The suggested fix would downgrade vinext to 0.2.1, so it is left alone.

## First deploy, 16 Dec 2026

Server-rendered on the Workers **free plan**, which allows 10 ms of CPU per request.

| Request | CPU time | Result |
| --- | --- | --- |
| Meaning page | 138 ms | 200 sometimes, 503 other times |
| Home | 137 ms | 200 sometimes, 503 other times |
| Report | 283 ms | 200 |
| Share card (`next/og`) | not logged for failures | almost always 503 |

- Cloudflare lets some requests go over, then stops them with "Worker exceeded CPU time limit". In one run, 7 of 10 requests failed.
- `x-vinext-cache` was `MISS` on every repeat request, so edge caching didn't reduce the work.
- Time to first byte was about 0.14 to 0.3 s when a page did load.

**Conclusion:** this setup doesn't fit the free plan. It would need the paid plan (at least $5 a month), or pages that aren't rendered per request.

AnkSutra took the second route and is now a static export: files only, with no Worker. Dropping the Workers adapter also cut the home page's JavaScript from 160.8 KB to 149.0 KB. The server-rendered version is in Git history, up to commit 331c9be.
