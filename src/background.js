importScripts("config.js", "defaults.js");

const { DEFAULT_SETTINGS, DEFAULT_LICENSE, DEFAULT_STATS } = globalThis.CleanFeedDefaults;
const { LEMON_SQUEEZY_API, EXPECTED_STORE_ID, EXPECTED_PRODUCT_ID } = globalThis.CleanFeedConfig;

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

  // Local test key for development preview before connecting Lemon Squeezy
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

  try {
    const body = new URLSearchParams({
      license_key: key,
      instance_name: "CleanFeed Chrome Extension"
    });
    const res = await fetch(`${LEMON_SQUEEZY_API}/activate`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: body.toString()
    });
    const data = await res.json();

    if (!res.ok || !data.activated) {
      return { ok: false, error: data.error || "Invalid or already used license key." };
    }

    if (EXPECTED_STORE_ID && String(data.meta?.store_id) !== String(EXPECTED_STORE_ID)) {
      return { ok: false, error: "License key does not belong to this store." };
    }
    if (EXPECTED_PRODUCT_ID && String(data.meta?.product_id) !== String(EXPECTED_PRODUCT_ID)) {
      return { ok: false, error: "License key is for a different product." };
    }

    const license = {
      isPro: true,
      licenseKey: key,
      instanceId: data.instance?.id || "",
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
