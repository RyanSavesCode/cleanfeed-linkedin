// Payment & licensing configuration.
// Before publishing to the Chrome Web Store:
// 1. Create a $4.99 one-time product in Lemon Squeezy with License Keys enabled.
// 2. Replace CHECKOUT_URL with your Lemon Squeezy checkout link.
// 3. Optionally set EXPECTED_STORE_ID / EXPECTED_PRODUCT_ID to lock validation to your product.
(function (root) {
  const CleanFeedConfig = {
    PRODUCT_NAME: "CleanFeed Pro",
    PRICE_LABEL: "$4.99 one-time",
    CHECKOUT_URL: "https://your-store.lemonsqueezy.com/checkout/buy/REPLACE_WITH_VARIANT_ID",
    LEMON_SQUEEZY_API: "https://api.lemonsqueezy.com/v1/licenses",
    EXPECTED_STORE_ID: null,
    EXPECTED_PRODUCT_ID: null,
    SUPPORT_EMAIL: "support@yourdomain.com"
  };

  root.CleanFeedConfig = CleanFeedConfig;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = CleanFeedConfig;
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
