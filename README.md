# Baithak Cafe — Customer Ordering Website (static)

A standalone, static version of the Baithak Cafe customer ordering page
(the same experience served by the backend at `/api/order` and `/api/qr/{token}`).
It has **no login, no build step and no secrets** — just two files:

| File         | Purpose |
|--------------|---------|
| `index.html` | The whole ordering site (black/gold theme, menu, search, cart, ordering, payment, order tracking). |
| `config.js`  | **The single configuration value**: `apiBase` — the backend URL. Nothing else to edit. |

It talks to the existing backend public API only:

- `GET  /api/public/shop?table={QR_TOKEN}` — menu + table identification
- `POST /api/public/online-orders` — place order
- `GET  /api/public/online-orders/{token}` — order status (auto-polls)
- `POST /api/public/quote` — delivery quote
- `POST /api/public/track` — track by order number + phone
- `POST /api/public/online-orders/{token}/proof` — UPI payment proof
- `GET  /api/files/...` — menu images / UPI QR (loaded from the backend origin)

Everything else (staff login, orders, reports, settings) stays behind the
backend's authentication and is **not** reachable from this site.

## URL format for table QR codes

```
https://YOUR-STATIC-DOMAIN/?table=QR_TOKEN
```

`QR_TOKEN` is the existing `qr_token` of the table (Owner → Setup / `/api/tables`).
The token is read from the URL once; there is no UI that lets a customer change it.
Invalid or expired tokens show a clear error message ("This table QR code is not
valid. Please ask our staff.").

The site also still recognises the legacy path form `/qr/{token}` if your host
serves it that way.

## Configuration

`config.js`:

```js
window.BAITHAK_CONFIG = {
  apiBase: "https://baithak-pos-wmbt.onrender.com/api",
};
```

Change only `apiBase` if the backend URL ever changes. The backend origin used
for images is derived from it automatically.

## Deploying (free static hosting)

The backend CORS policy already allows any origin, so any of these work as-is.

### Option A — GitHub Pages (separate repo, simplest)

1. Create a new repository, e.g. `baithak-cafe-menu`.
2. Copy the **contents** of `customer-site/` (`index.html`, `config.js`, `README.md`)
   into the root of that repository.
3. Repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch**
   → branch `main`, folder `/ (root)` → Save.
4. Your site is live at `https://YOUR-USER.github.io/baithak-cafe-menu/`.

### Option B — GitHub Pages from this repo (via Actions)

Add `.github/workflows/customer-site.yml` in the Baithak-pos repo that publishes
`customer-site/` with `actions/upload-pages-artifact` + `actions/deploy-pages`
(Pages source must be set to "GitHub Actions"). This keeps the site in the same
repo as the POS.

### Option C — Cloudflare Pages (recommended for custom domains)

1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the `Baithak-pos` repo → **Build command: (leave empty)**
   → **Build output directory: `customer-site`** → Deploy.
3. Every git push to `main` redeploys automatically.

### Option D — Netlify

New site → "Deploy manually" → drag-and-drop the `customer-site` folder, or
connect the repo with base directory `customer-site` and no build command.

## Testing before replacing printed QR codes

1. Deploy the site (any option above) and confirm it opens on a phone.
2. Get a real table token: log in as Owner on the staff POS → Setup screen shows
   each table's QR, **or** call `GET /api/tables` with an owner token.
3. Open `https://YOUR-STATIC-DOMAIN/?table=REAL_TOKEN` on your phone:
   - the pill shows **"Table N · Dine-in"**,
   - the live menu, prices, images and availability load,
   - search + category chips work,
   - you can build a cart and reach the checkout screen.
4. Confirm error handling:
   - `https://YOUR-STATIC-DOMAIN/?table=not-a-real-token` → clear invalid-QR message,
   - with the backend asleep, the page shows "Waking up our server…" instead of a
     blank screen, then loads when the backend answers.
5. **Do not place a live order during testing** until you're ready; if you do,
   it appears in the kitchen exactly like any QR order (and the owner can delete
   a test order from Orders → owner delete).
6. Only after steps 3–4 pass, generate new QR codes pointing at
   `https://YOUR-STATIC-DOMAIN/?table=REAL_TOKEN` and replace the printed ones.
   Keep the old `/api/qr/{token}` QR codes working meanwhile — that backend
   route is untouched and remains the fallback.

## Notes

- The backend's original customer page (`/api/order`, `/api/qr/{token}`) is
  **unchanged** and keeps serving as a fallback.
- No secrets are embedded here; only the public backend URL.
- Works on Android, iPhone and desktop browsers; layout is responsive.
