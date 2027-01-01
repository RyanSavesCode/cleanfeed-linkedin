// Gumroad payment & licensing configuration.
// Before publishing to the Chrome Web Store:
// 1. Create a $4.99 Digital Product on Gumroad and toggle "Generate a unique license key per sale" ON.
// 2. Replace CHECKOUT_URL with your Gumroad product URL (e.g. https://yourname.gumroad.com/l/cleanfeed-pro).
// 3. Replace GUMROAD_PRODUCT_ID with the Product ID shown under Gumroad's License Key settings.
(function (root) {
  const CleanFeedConfig = {
    PRODUCT_NAME: "CleanFeed Pro",
    PRICE_LABEL: "$4.99 one-time",
    CHECKOUT_URL: "https://yourname.gumroad.com/l/cleanfeed-pro",
    GUMROAD_VERIFY_API: "https://api.gumroad.com/v2/licenses/verify",
    GUMROAD_PRODUCT_ID: "REPLACE_WITH_GUMROAD_PRODUCT_ID",
    MAX_ACTIVATIONS: 5,
    SUPPORT_EMAIL: "support@yourdomain.com"
  };

  root.CleanFeedConfig = CleanFeedConfig;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = CleanFeedConfig;
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
