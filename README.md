# Best Robot Lawn Mowers

A curated public directory of robot lawn mowers — wire-free LiDAR / RTK / vision models and boundary-wire machines. **A Justamanstanding project.**

The site is a static Astro app. There is no CMS, auth, or backend. The homepage is a filterable index of published listings. Each listing is one Markdown file that becomes one SEO page, with an official manufacturer product photo when the brand publishes one.

Live site: **https://www.bestlawnrobots.com** (apex redirects to www). GitHub Pages is the public host; Railway is leftover.

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev
```

Open the URL Astro prints (usually `http://localhost:4321/`).

```bash
npm run build    # photo gate, then static site to dist/
npm run preview  # Astro preview of dist/
npm start        # serve dist/ (Railway start command)
```

`astro.config.ts`:

- `site`: `https://www.bestlawnrobots.com`
- `base`: `/`

## Deploy

Production publishes from `main` via GitHub Actions → GitHub Pages (`.github/workflows/deploy.yml`). Custom domain: **www.bestlawnrobots.com** (apex `bestlawnrobots.com` redirects to www).

`railway.toml` is leftover so Railway does not break during DNS cutover. It still:

1. `npm run build` → `dist/`
2. `npm start` → serve `dist/` on `$PORT`

If you prefer Railpack’s built-in static file server instead of `serve`, set the service variable `RAILPACK_STATIC_FILE_ROOT=dist` (and `RAILPACK_NODE_VERSION=22`).

PR CI (`.github/workflows/build.yml`) runs `npm run check:photos` then `npm run build` on every pull request and uploads a `site-preview` artifact. Published listings without `/mowers/{slug}.webp` fail the PR. Both the PR build and the Pages deploy check out the repo with `fetch-depth: 0`.

## Price history

`npm run build` starts with `node scripts/build-price-history.mjs`. That script walks the git history of each file in `src/content/listings/` and writes `src/data/price-history.json`: one point each time `priceUsd` changes by at least $1 (a smaller gap, such as $2,599 and $2,599.99, is the same price), and a stock field if a listing ever has `stock`, `stockStatus`, `availability`, or `inStock`. A whole-dollar high next to a `.99` price is compared one cent under that high, and a drop within a cent of a whole dollar is shown as that dollar. The date is the `updated` value on that commit, or the commit’s calendar date when `updated` is missing. The committed JSON is the fallback when a checkout is shallow. Do not hand-edit it, and do not put sale end dates in it. `/deals/` and the listing-page chart read this file. Listing prices themselves stay in the Markdown frontmatter.

## Mower finder

`/finder/` ranks published listings by lawn size, steepest slope, and budget. The page embeds a small JSON catalog at build time. Optional filters are wire-free, RTK, vision, LiDAR, and all-wheel drive (a published drive type of AWD, all-wheel drive, or 4WD). A missing slope, price, or drive type is reported as not published and does not pass that filter. Without JavaScript, the page lists every mower by its published coverage band. Query parameters hold the filters so a result can be linked. Cards link to the listing on this site.

## Ownership guides

`/guides/` is for a mower that is already owned: wire-free setup, winter storage, blades, RTK signal, and slopes. Copy lives in `src/content/guides/`. A charge level, interval, temperature, or angle is included only when a manufacturer manual or support page states it, and that page is linked from the guide. The yard guide remains the coverage directory. Listing prices and listing copy are not edited from a guide.

## IndexNow

After a successful GitHub Pages deploy from `main`, `.github/workflows/deploy.yml` POSTs canonical `www` URLs to [IndexNow](https://www.indexnow.org/) (Bing and other IndexNow engines). The public key file is `public/e61f9748dc7a489d4f882c6f70d98446.txt` → `https://www.bestlawnrobots.com/e61f9748dc7a489d4f882c6f70d98446.txt`. Submissions use changed listing slugs as `/mowers/<slug>/` plus the homepage (and hub/about pages when those files change); layout/config diffs fall back to the live sitemap. The job waits for the key file to be live, logs HTTP 200/202 as success, and never fails the deploy. Dry-run: `node scripts/indexnow.mjs --dry-run --from HEAD~1 --to HEAD`.

## Publisher contract: add a listing

Create **one Markdown file** in `src/content/listings/`. Filename should match the slug, e.g. `segway-navimow-x390.md`.

Only `status: published` listings appear on the homepage and get a public page. Drafts are validated at build time but not routed.

Official product pages are the source of truth. **If a spec is not on the official page, omit the field rather than guess.** Leave `affiliateUrl` empty (`""`) unless there is a real affiliate URL.

Published listings require an official manufacturer product still. Save it as `public/mowers/{slug}.webp` (non-empty) and set `image: /mowers/{slug}.webp` in frontmatter. Log the manufacturer page and exact file URL in `public/mowers/SOURCES.txt`. Never generate photos of real mowers. Drafts may omit `image`. A published listing missing the still, the `image` field, or the file fails `npm run build` / CI — do not merge it.

### Frontmatter schema (required unless marked optional)

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | Page heading, usually `Brand Model`. |
| `brand` | string | e.g. `Segway Navimow`. |
| `slug` | string | Lowercase kebab-case. Used as `/mowers/{slug}/`. |
| `model` | string | SKU / model name. |
| `status` | `published` \| `draft` | Drafts do not ship as pages. |
| `priceUsd` | number, **optional** | USD number only. Omit if unknown. |
| `priceNote` | string | Always explain the price (MSRP, cart, date). Use `""` only if there is truly nothing to say. |
| `coverageAcres` | number | Manufacturer recommended area, in acres. |
| `slopePercent` | number, **optional** | Max slope **inside** the work area, percent. |
| `navigation` | enum or array | `lidar` \| `rtk` \| `vision` \| `boundary-wire` \| `hybrid`. Use an array when mixed, e.g. `[rtk, vision]`. |
| `wireFree` | boolean | `true` if no perimeter wire is required for a normal install. |
| `whoItsFor` | string | Short, specific. Not a slogan. |
| `verdict` | string | Full listing-page verdict, including the catch. Dated price and stock notes belong here and in `priceNote`, not on the card. |
| `cardSummary` | string | **Required.** Card blurb only: what it is for and the main catch, about 15–25 words. No prices, dates, cart checks, product.js, or stock notes. |
| `affiliateUrl` | string, **optional** | Full URL or `""`. |
| `officialUrl` | string | Required. Official product URL. |
| `image` | string, **required when published** | Must be exactly `/mowers/{slug}.webp`. Drafts may omit. |
| `updated` | date | `YYYY-MM-DD`. Date specs were checked. |

Optional extras (all omitted unless the official page states them): `cuttingWidthIn` (number, inches), `cuttingHeight` (string), `noiseDb` (number), `weightLbs` (number), `ipRating` (string), `driveType` (string).

### Markdown body (write these four sections)

1. **What it is**
2. **Who it's for**
3. **Standout details** (specs and real differentiators)
4. **Honest verdict** (including caveats)

Link the official source in the body. Rebuild (`npm run build`) must stay green — Zod fails on invalid frontmatter, and `check:photos` fails if a published still is missing.

### Minimal example

```yaml
---
title: Example Brand Model X
brand: Example
slug: example-brand-model-x
model: Model X
status: draft
priceUsd: 1999
priceNote: MSRP on the official US page on 26 Aug 2026.
coverageAcres: 0.5
slopePercent: 30
navigation:
  - vision
  - rtk
wireFree: true
whoItsFor: Flat suburban lawns up to half an acre that want a vision mower and no buried wire.
verdict: Fine for a simple half-acre; skip it if the yard is steep or heavily treed.
cardSummary: Vision and RTK mower for a flat half acre and no buried wire. The catch is steep ground or heavy tree cover.
affiliateUrl: ""
officialUrl: https://example.com/products/model-x
updated: 2026-08-26
---

## What it is

## Who it's for

## Standout details

## Honest verdict
```

## Project structure

```
src/content.config.ts          # Zod schema (source of truth)
src/content/listings/*.md      # one file per mower
src/pages/index.astro          # filterable directory
src/pages/wire-free.astro      # indexable hub of published wireFree listings
src/pages/best-robotic-lawn-mowers-2026.astro  # yard-fit catalog (not a ranked best-of)
src/pages/best-robot-mower-for-hills.astro     # AWD or published slope 70%+
src/pages/best-robot-mower-for-1-acre.astro    # published coverage 1 acre+ and 0.75–1 near-misses
src/content/hubs/*.md          # hub copy (title/description/body)
src/lib/hubs.ts                # hub filters (yard-fit bands, hills, 1 acre+)
src/pages/mowers/[slug].astro  # listing pages
src/pages/deals.astro          # prices below each model's recorded high
src/pages/finder.astro         # lawn, slope, and budget ranker
src/pages/guides/              # ownership guides (setup, winter, blades, RTK, slopes)
src/content/guides/*.md        # guide copy
src/pages/about.astro          # methodology
src/data/price-history.json    # generated price series (git history of listings)
scripts/build-price-history.mjs
src/lib/site.ts                # branding, formatting, paths
public/mowers/                 # official product stills
scripts/check-listing-photos.mjs  # published listings must have a still
scripts/indexnow.mjs              # post-deploy IndexNow ping (Bing)
.github/workflows/deploy.yml   # GitHub Pages production deploy + IndexNow
railway.toml                   # leftover Railway static deploy (DNS cutover)
```

Homepage filters are static: they run in a small client script against `data-*` attributes and URL search params (`?wire=free&coverage=under-0.5&nav=lidar`). No backend. Those chips are not Google URLs. `/wire-free/` is the indexable catalog of published listings with `wireFree: true`. `/best-robotic-lawn-mowers-2026/` is a yard-fit directory (not a ranked test). `/best-robot-mower-for-hills/` lists AWD or published slope ≥ 70% (copy still covers lower % as weaker matches). `/best-robot-mower-for-1-acre/` lists published coverage ≥ 1 acre plus 0.75–1 acre near-misses. Hub copy lives in `src/content/hubs/`. Ownership guides live in `src/content/guides/` and are linked from the header.

## Seed listings

Published listings, specs checked against official pages on 26 Aug 2026:

- [Segway Navimow X390](https://navimow.com/products/segway-navimow-x390)
- [Mammotion LUBA 3 AWD 1500](https://us.mammotion.com/products/luba-3-awd-robot-lawn-mower)
- [Worx Landroid Vision Cloud WR310.1](https://www.worx.com/landroid-vision-cloud.html)
- [ECOVACS GOAT A3000 LiDAR PRO](https://www.ecovacs.com/us/shop/goat-robotic-lawn-mower/goat-a3000-lidar-pro)
