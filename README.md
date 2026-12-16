# AnkSutra

A free Indian numerology calculator in English and Hindi. Next.js App Router on Cloudflare Workers, built with [vinext](https://github.com/cloudflare/vinext).

- [SPEC.md](SPEC.md): what Phase 1 covers. "Agreed changes" at the top overrides the rest.
- [POC.md](POC.md): Cloudflare measurements and workarounds.
- [lib/numerology/README.md](lib/numerology/README.md): how each number is calculated.

## Run it

Needs Node 24 (`nvm use`).

```sh
npm install
npm run dev        # development server
npm run build      # production build
npm run start      # run the built Worker locally
```

## Check it

```sh
npm test           # engine tests; fails below 100% coverage
npm run test:e2e   # browser tests, using your installed Chrome (set E2E_PORT if 4173 is busy)
npm run lint
npm run typecheck
```
