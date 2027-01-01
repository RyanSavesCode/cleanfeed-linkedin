# Stripe Checkout Integration TODO

This file is the single source of truth for completing the Hosted Stripe Checkout integration added in `server/index.js`.

## Values to Replace

The following values are placeholders and must be updated before going live.

**Files containing placeholders:**
- [server/index.js](server/index.js)
- [.env.example](.env.example)

| Field | Current Value | What to Set |
|-------|--------------|-------------|
| `mode` | `payment` | Keep `"payment"` for one-time CleanFeed Pro ($4.99), or switch to `"subscription"` for recurring billing (which will also enable `payment_method_collection: "always"`). |
| `success_url` | `${domain}/success?session_id={CHECKOUT_SESSION_ID}` | Your actual post-payment success page URL. Keep the `{CHECKOUT_SESSION_ID}` template so you can verify the completed session. |
| `cancel_url` | `${domain}/checkout.html` | Your actual cancel/return page URL. |
| `line_items[].price` | `price_...` | Your actual Stripe Price ID from the [Stripe Dashboard](https://dashboard.stripe.com/prices) or API. |
| `STRIPE_SECRET_KEY` | `sk_test_...` | Your Stripe secret key in `.env` (never commit `.env`). |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Your webhook signing secret from Stripe Dashboard or `stripe listen`. |
| `DOMAIN` | `http://localhost:4242` | Your deployed server/site base URL in production. |

## Configured Parameters

These parameters were configured in Checkout Studio and are already set in code.

**Files containing these parameters:**
- [server/index.js](server/index.js)

| Parameter | Value |
|-----------|-------|
| `ui_mode` | `hosted_page` *(Stripe Node SDK `23.4.0` >= `21.0.0`; use `"hosted"` if downgrading below `21.0.0`)* |
| `billing_address_collection` | `auto` |
| `phone_number_collection` | `{ enabled: false }` |
| `automatic_tax` | `{ enabled: true }` |
| `allow_promotion_codes` | `false` |
| `payment_method_collection` | `always` *(included automatically only when `mode === "subscription"`)* |
| `submit_type` | `auto` |
| `integration_identifier` | `hosted_web_0001` |
| `origin_context` | `web` |

## Setup & Next Steps

### 1. Environment & Dependencies
```bash
cp .env.example .env
# Edit .env with your Stripe test keys from https://dashboard.stripe.com/test/apikeys
npm install
npm run start:server
```

### 2. Project Structure (New / Updated Files)
- [server/index.js](server/index.js) — Minimal Express server with `POST /api/create-checkout-session` and `POST /api/webhook`, also serving static files from `docs/`.
- [.env.example](.env.example) — Template for required Stripe environment variables (`.env` is gitignored).
- [package.json](package.json) — Added `stripe`, `express`, `dotenv`, and the `start:server` script.

### 3. How the Flow Works
1. A form or button posts to `POST /api/create-checkout-session`.
2. The server creates a Hosted Stripe Checkout Session and responds with `303` redirect to `session.url`.
3. After payment, Stripe redirects the customer to `success_url` and sends a `checkout.session.completed` event to `POST /api/webhook`.

### 4. Testing in Test Mode
1. Use `sk_test_...` in `.env` and create a test Price in Stripe Test Mode (`$4.99` one-time).
2. Forward webhooks locally with the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:4242/api/webhook
   ```
3. Use Stripe's standard test cards:
   - Success: `4242 4242 4242 4242` (any future expiry, any 3-digit CVC)
   - Declined: `4000 0000 0000 0002`

### 5. Production Next Steps
- Enable **Stripe Tax** in your Stripe Dashboard (required because `automatic_tax: { enabled: true }` is set).
- Deploy `server/index.js` (e.g., Render, Railway, Fly.io, or Vercel) — GitHub Pages only hosts static files and cannot run server-side `STRIPE_SECRET_KEY` calls.
- Implement fulfillment inside the `checkout.session.completed` webhook handler (e.g., issue and email a Pro license key, or persist the paid customer's email/license for extension verification).
- Point your checkout button (`docs/checkout.html` and `src/config.js`) to your deployed server's checkout endpoint.

### Resources
- Stripe Support: https://support.stripe.com
- Stripe MCP & Docs: https://docs.stripe.com/mcp
