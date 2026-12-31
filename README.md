# CleanFeed for LinkedIn

A Manifest V3 Chrome extension that hides LinkedIn promoted posts, suggested clutter, and sidebar distractions — with a one-time $4.99 Pro tier (Focus Mode, keyword muting, and post-type filters) powered by Lemon Squeezy license keys with zero backend server cost.

## Try it locally

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this folder (`/home/ubuntu/repos/cleanfeed-linkedin`).
4. Visit `https://www.linkedin.com/feed/` or open `test/demo.html` to test filters.
5. To preview Pro features locally, click **Have a key?** in the popup and enter `CLEANFEED-DEV-PRO`.

## Run tests & package for Chrome Web Store

```bash
npm test
npm run package
```

`npm run package` outputs `dist/cleanfeed-linkedin-v1.0.0.zip`, ready to upload to the Chrome Web Store Developer Dashboard ($5 one-time registration fee).

## Go live with automated payments ($4.99 one-time)

1. Create a free [Lemon Squeezy](https://www.lemonsqueezy.com) store (Merchant of Record — handles global sales tax/VAT automatically).
2. Create a product called **CleanFeed Pro** at **$4.99 one-time** and enable **Generate license keys** (limit 3–5 activations per key).
3. Update `src/config.js`:
   - Set `CHECKOUT_URL` to your Lemon Squeezy checkout URL.
   - Set `EXPECTED_STORE_ID` and `EXPECTED_PRODUCT_ID` from your Lemon Squeezy dashboard.
4. Remove the `CLEANFEED-DEV-PRO` test bypass in `src/background.js` before uploading your production zip.
5. Run `npm run package` and upload the zip to the Chrome Web Store.
