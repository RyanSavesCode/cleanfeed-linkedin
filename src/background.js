importScripts("config.js", "defaults.js");

const { DEFAULT_SETTINGS, DEFAULT_LICENSE, DEFAULT_STATS } = globalThis.CleanFeedDefaults;
const { GUMROAD_VERIFY_API, GUMROAD_PRODUCT_ID, MAX_ACTIVATIONS } = globalThis.CleanFeedConfig;

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(["settings", "license"], (data) => {
    if (!data.settings) {
      chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
    }
    if (!data.license) {
      chrome.storage.sync.set({ license: DEFAULT_LICENSE });
    }
  });
  chrome.storage.local.get(["stats"], (data) => {
    if (!data.stats) {
      chrome.storage.local.set({ stats: DEFAULT_STATS });
    }
  });
});

async function activateLicenseKey(licenseKey) {
  const key = (licenseKey || "").trim();
  if (!key) {
    return { ok: false, error: "Please enter a license key." };
  }

  // Local test key for development preview before connecting Gumroad
  if (key === "CLEANFEED-DEV-PRO") {
    const license = {
      isPro: true,
      licenseKey: key,
      instanceId: "dev-local",
      validatedAt: Date.now()
    };
    await chrome.storage.sync.set({ license });
    return { ok: true, license };
  }

  if (!GUMROAD_PRODUCT_ID || GUMROAD_PRODUCT_ID === "REPLACE_WITH_GUMROAD_PRODUCT_ID") {
    return { ok: false, error: "Gumroad Product ID is not configured yet in src/config.js." };
  }

  try {
    const body = new URLSearchParams({
      product_id: GUMROAD_PRODUCT_ID,
      license_key: key,
      increment_uses_count: "true"
    });
    const res = await fetch(GUMROAD_VERIFY_API, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: body.toString()
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      return { ok: false, error: data.message || "Invalid license key." };
    }

    if (data.purchase?.refunded || data.purchase?.chargebacked) {
      return { ok: false, error: "This license key was refunded." };
    }

    if (MAX_ACTIVATIONS && typeof data.uses === "number" && data.uses > MAX_ACTIVATIONS) {
      return { ok: false, error: `License key activation limit (${MAX_ACTIVATIONS}) reached.` };
    }

    const license = {
      isPro: true,
      licenseKey: key,
      instanceId: data.purchase?.id || "",
      validatedAt: Date.now()
    };
    await chrome.storage.sync.set({ license });
    return { ok: true, license };
  } catch (err) {
    return { ok: false, error: "Network error verifying license. Check your connection." };
  }
}

async function deactivateLicense() {
  await chrome.storage.sync.set({ license: DEFAULT_LICENSE });
  return { ok: true };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return;

  if (message.type === "CLEANFEED_REPORT_HIDDEN") {
    const tabId = sender.tab && sender.tab.id;
    if (tabId && typeof message.sessionCount === "number") {
      const text = message.sessionCount > 0 ? String(Math.min(message.sessionCount, 999)) : "";
      chrome.action.setBadgeText({ tabId, text }).catch(() => {});
      chrome.action.setBadgeBackgroundColor({ tabId, color: "#0D9488" }).catch(() => {});
    }

    chrome.storage.local.get(["stats"], (data) => {
      const stats = Object.assign({}, DEFAULT_STATS, data.stats || {});
      stats.totalHidden = (stats.totalHidden || 0) + (message.delta || 0);
      stats.sessionHidden = message.sessionCount || 0;
      stats.byReason = Object.assign({}, stats.byReason || {});
      if (message.reasons) {
        for (const [k, v] of Object.entries(message.reasons)) {
          stats.byReason[k] = (stats.byReason[k] || 0) + v;
        }
      }
      chrome.storage.local.set({ stats });
    });
    return;
  }

  if (message.type === "CLEANFEED_ACTIVATE_LICENSE") {
    activateLicenseKey(message.licenseKey).then(sendResponse);
    return true;
  }

  if (message.type === "CLEANFEED_DEACTIVATE_LICENSE") {
    deactivateLicense().then(sendResponse);
    return true;
  }
});
