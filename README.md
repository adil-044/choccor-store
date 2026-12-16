# Choccor Gourmet Chocolates

Premium ecommerce foundation for **Choccor** (owner **Courtney Foreman**, he/him) — handmade chocolates and natural juices. Agency: **Uptisement**.

Amboras-style editorial brand homepage (cream linen paper, Cormorant/Outfit/IBM Plex Mono) plus a full storefront: shop (Medusa categories), PDPs, fundraiser, drinks, story, contact, FAQ, Medusa cart, and Stripe checkout. Seeded catalog fallback when the publishable key is unset.

**Production:** https://choccor.store (VPS + Caddy → `next start` on port 8000)  
**API / Admin:** https://api.choccor.store · https://admin.choccor.store/app

See `storefront/DEPLOY.md` for env vars and Medusa backend requirements.

## Stack

| Layer | Tech |
|---|---|
| Storefront | Next.js 15 (App Router), TypeScript, Tailwind, GSAP, Lenis |
| Backend | Medusa v2.22.7 Store API |
| Payments | Stripe Payment Element via Medusa (`pp_stripe_stripe`) |
| Catalog | Live Medusa products (CAD) with seeded fallback |
| Deploy | `next build && next start -p 8000` behind Caddy |

## Monorepo layout

```
backend/       Medusa v2 API + admin + seed script
storefront/    Next.js storefront (static-exportable)
docs/          Open questions & design references
.github/       Pages deploy workflow
```

## Storefront

```bash
cd storefront
cp .env.example .env.local   # set publishable + Stripe keys for live API
npm install
npm run dev                  # http://127.0.0.1:8000
npm run build && npm start   # production on :8000
```

Without `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, pages use the seeded catalog fallback (all prices show **Price coming soon**).

## Backend (Medusa v2, optional)

Requires PostgreSQL. Copy `backend/.env.template` → `backend/.env` and set `DATABASE_URL` (never commit `.env`).

```bash
cd backend
npm install --legacy-peer-deps
npm run dev
npm run seed   # placeholder prices only
```

Storefront optional env (`storefront/.env.local` — gitignored):

```bash
MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
```

## Placeholders (do not invent)

- **Prices:** always shown as **Price TBC** until Courtney confirms retail pricing. Wholesale order-form costs are never displayed.
- **Phone / email / address:** unconfirmed — omitted or marked TBC. Do not publish conflicting numbers from source materials.
- **Reviews:** only Kathleen & Rose quotes from approved copy.
- See [`docs/OPEN_QUESTIONS.md`](docs/OPEN_QUESTIONS.md).

## Design notes

- Cream / linen `#F4EDE4`, deep cocoa accent, gold secondary
- Display: Cormorant Garamond · Body: Outfit · Specs: IBM Plex Mono
- Real product photography only (Courtney’s mockups)
- No invented ratings, review counts, shipping promises, or stats

## Scripts

| Package | Command | Purpose |
|---|---|---|
| storefront | `npm run dev` | Dev server :43123 |
| storefront | `npm run build` | Static export → `out/` (+ `.nojekyll`) |
| storefront | `npm run build:pages` | Pages build with `/choccor-store` base path |
| storefront | `npm run serve:static` | Serve `out/` on :43210 |
| backend | `npm run seed` | Seed Choccor products (placeholder amounts) |

## CI / GitHub Pages

Push to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml): builds the storefront with `NEXT_PUBLIC_BASE_PATH=/choccor-store` (seeded catalog, no Medusa), uploads the artifact, and deploys with `actions/deploy-pages`. Enable **Settings → Pages → Source: GitHub Actions** on the GitHub repo.
