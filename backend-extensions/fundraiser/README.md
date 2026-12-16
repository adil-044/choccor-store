# Fundraiser donation API (Medusa 2.22.7)

Custom store route for Choccor’s pay-what-you-want fundraiser.

- **Route:** `POST /store/fundraiser/donate`
- **Purpose:** Validate a CAD donation amount, add a **Fundraiser donation** line item with a custom `unit_price`, and optionally add one **lifestyle** gift at `unit_price: 0`.
- **Deploy target:** copy into the existing Medusa project at `/opt/choccor/backend` on the VPS (this folder is **not** deployed with the Next.js storefront).

## Request body

```json
{
  "cart_id": "cart_…",
  "amount_cad": 25,
  "gift_variant_id": "variant_…" 
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `cart_id` | yes | Existing Medusa cart id (storefront cookie `_medusa_cart_id`) |
| `amount_cad` | yes | Major units (dollars). Must be ≥ `minimumAmountCad` in config |
| `gift_variant_id` | no | Must belong to a product in category handle `lifestyle` |

Headers: same as other store routes (`x-publishable-api-key`).

## Install into `/opt/choccor/backend`

From this repo on a machine that can SSH to the VPS (or after `git pull` on the VPS if the monorepo is cloned there):

### 1. Copy files

```bash
# On the VPS, with REPO pointing at a checkout that contains backend-extensions/
BACKEND=/opt/choccor/backend
EXT="$REPO/backend-extensions/fundraiser"

# Config (shared constants + Courtney TODO)
mkdir -p "$BACKEND/src/lib"
cp "$EXT/config.ts" "$BACKEND/src/lib/fundraiser-config.ts"

# Store API route
mkdir -p "$BACKEND/src/api/store/fundraiser/donate"
cp "$EXT/src/api/store/fundraiser/donate/route.ts" \
  "$BACKEND/src/api/store/fundraiser/donate/route.ts"
```

The route imports config from `../../../../lib/fundraiser-config` relative to  
`src/api/store/fundraiser/donate/route.ts` → `src/lib/fundraiser-config.ts`.

### 2. Config edits

No `medusa-config.ts` changes are required. File-based routing under `src/api/` is picked up automatically.

Optional: align `minimumAmountCad` / `giftThresholds` with  
`storefront/src/lib/fundraiserConfig.ts` (keep both files in sync after Courtney confirms).

### 3. Migrations

**None.** This extension only adds an API route and uses existing cart / product tables.

### 4. Admin setup (one-time)

1. Create product categories if missing: `chocolates`, `bars`, `drinks`, `lifestyle`.
2. Create a product with handle **`fundraiser-donation`** and one variant (price can be CA$0 — the route overrides `unit_price`). Publish it to the storefront sales channel.
3. Put thank-you gift SKUs (mug, t-shirt, keychain, etc.) in the **`lifestyle`** category with photos and names. If the category is empty, the storefront shows an empty state (no invented products).

### 5. Rebuild & restart Medusa

```bash
cd /opt/choccor/backend
npm run build
# then restart your process manager, e.g.:
# systemctl restart choccor-medusa
# or: pm2 restart choccor-backend
```

### 6. Smoke test

```bash
curl -sS -X POST https://api.choccor.store/store/fundraiser/donate \
  -H "content-type: application/json" \
  -H "x-publishable-api-key: $PUBLISHABLE_KEY" \
  -d '{"cart_id":"cart_xxx","amount_cad":5}'
```

Expect `200` with a `cart` payload that includes a Fundraiser donation line.

## Behaviour notes

- Amounts below `FUNDRAISER_CONFIG.minimumAmountCad` are rejected.
- If `giftThresholds` is empty (default), any donation ≥ minimum may include one gift.
- If thresholds are set later, a gift is only allowed when `amount_cad` meets the lowest threshold.
- Gift variants outside category `lifestyle` are rejected.
- Uses `addToCartWorkflow` with `unit_price` so Medusa marks lines as custom-priced.
