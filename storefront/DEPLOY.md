# Deploying the Choccor storefront

Self-hosted Next.js on a VPS behind Caddy at **https://choccor.store** (and www).
This is **not** a GitHub Pages static export.

## Runtime

```bash
cd storefront
cp .env.example .env.local   # fill in real keys
npm ci
npm run build
npm start                    # next start -p 8000 -H 0.0.0.0
```

Point Caddy (or nginx) at `127.0.0.1:8000` for `choccor.store` and `www.choccor.store`.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Yes | `https://api.choccor.store` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Yes | Store publishable API key from Medusa Admin → Settings → Publishable API Keys. **Never commit this.** |
| `NEXT_PUBLIC_STRIPE_KEY` | For paid checkout | Stripe publishable key. If missing, checkout shows “Online payment coming soon”. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | `https://choccor.store` (SEO / OG / sitemap) |
| `NEXT_PUBLIC_DEFAULT_REGION` | Optional | Default `ca` (Canada / CAD) |

## Medusa backend changes required

On the Medusa v2 API (`api.choccor.store` / this repo’s `backend/`):

1. **Stripe payment module** in `medusa-config.ts` — provider id resolves to `pp_stripe_stripe`:

```ts
{
  resolve: "@medusajs/medusa/payment",
  options: {
    providers: [
      {
        resolve: "@medusajs/medusa/payment-stripe",
        id: "stripe",
        options: {
          apiKey: process.env.STRIPE_API_KEY, // Stripe secret key
          webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
        },
      },
    ],
  },
},
```

2. **`STORE_CORS`** must include the live storefront origins, e.g.:

```
STORE_CORS=https://choccor.store,https://www.choccor.store,http://localhost:8000,http://127.0.0.1:8000
```

3. **Stripe webhook** to Medusa:

- Path: `/hooks/payment/stripe_stripe`
- Full URL: `https://api.choccor.store/hooks/payment/stripe_stripe`
- Events: at least `payment_intent.succeeded`, `payment_intent.payment_failed`, `payment_intent.amount_capturable_updated` (per Medusa Stripe docs)

4. **Region** — ensure a Canada (`ca`) region with CAD currency and at least one sales channel linked to the publishable key.

5. **Shipping** — configure pickup and/or delivery options in Admin. The storefront lists whatever Medusa returns; it never invents rates. If none exist for the cart, checkout shows a clear message.

## Process / port

- Build: `next build`
- Serve: `next start -p 8000`
- Health: `GET /` should return 200 once the process is up

## Notes

- Catalog pages use ISR (`revalidate = 60`) so Admin product edits appear without a full rebuild.
- Products without a Medusa price show **Price coming soon** and hide add-to-cart.
- Tax (e.g. HST) is calculated by Medusa — the storefront only displays cart totals from the API.
