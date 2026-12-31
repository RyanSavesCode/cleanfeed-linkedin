(function () {
  const { DEFAULT_SETTINGS, DEFAULT_LICENSE, getEffectiveSettings } = globalThis.CleanFeedDefaults;
  const { classifyPost } = globalThis.CleanFeedClassifier;

  let rawSettings = Object.assign({}, DEFAULT_SETTINGS);
  let licenseState = Object.assign({}, DEFAULT_LICENSE);
  let effectiveSettings = getEffectiveSettings(rawSettings, false);

  const hiddenElements = new WeakMap();
  let sessionCount = 0;
  let pendingStatsDelta = 0;
  let pendingReasons = {};
  let flushTimer = null;

  const FEED_CARD_SELECTORS = [
    ".feed-shared-update-v2",
    "div[data-urn^='urn:li:activity:']",
    "div[data-urn^='urn:li:aggregate:']",
    "div[data-id^='urn:li:activity:']",
    "[data-testid='feed-card']",
    "article.cleanfeed-demo-card"
  ];

  function isFeedPath() {
    const path = location.pathname || "/";
    return path === "/" || path.startsWith("/feed");
  }

  function applyRootAttributes() {
    const root = document.documentElement;
    if (!root) return;
    root.dataset.cfEnabled = String(Boolean(effectiveSettings.enabled));
    root.dataset.cfHidePromoted = String(Boolean(effectiveSettings.hidePromoted));
    root.dataset.cfHideNews = String(Boolean(effectiveSettings.hideNewsSidebar));
    root.dataset.cfHideMessaging = String(Boolean(effectiveSettings.hideMessagingDock));
    root.dataset.cfFocusMode = String(Boolean(effectiveSettings.focusMode));
    root.dataset.cfIsFeed = String(isFeedPath());
  }

  function ensureFocusBanner() {
    const existing = document.getElementById("cleanfeed-focus-banner");
    const shouldShow = effectiveSettings.enabled && effectiveSettings.focusMode && isFeedPath();
    if (!shouldShow) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    const main = document.querySelector("main") || document.querySelector(".scaffold-layout__main");
    if (!main) return;
    const banner = document.createElement("div");
    banner.id = "cleanfeed-focus-banner";
    banner.className = "cleanfeed-focus-banner";
    banner.innerHTML =
      "<h3>Focus Mode Active</h3>" +
      "<p>Your LinkedIn feed is hidden by CleanFeed Pro. Search, Messages, and Jobs remain available.</p>";
    main.prepend(banner);
  }

  function extractPostDescriptor(card) {
    const metaNodes = card.querySelectorAll(
      ".update-components-actor__sub-description, .feed-shared-actor__sub-description, " +
      ".update-components-actor__description, .update-components-header__text-view, " +
      "span[aria-hidden='true']"
    );
    const metaLabels = [];
    for (const node of metaNodes) {
      const txt = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (txt && txt.length <= 40) {
        metaLabels.push(txt);
      }
    }

    const headerEl = card.querySelector(
      ".update-components-header, .feed-shared-header, [data-cf-role='header']"
    );
    const bodyEl = card.querySelector(
      ".feed-shared-update-v2__description, .update-components-text, [data-cf-role='body']"
    );

    const hasPoll = Boolean(
      card.querySelector(".update-components-poll, [data-test-poll], [data-cf-poll='true']")
    );

    const isAdComponent = Boolean(
      card.matches("[data-ad-banner], .ad-banner-container") ||
      card.querySelector("[data-ad-banner], .ad-banner-container")
    );

    return {
      metaLabels,
      headerText: headerEl ? headerEl.textContent : "",
      bodyText: bodyEl ? bodyEl.textContent : card.textContent.slice(0, 600),
      hasPoll,
      isAdComponent
    };
  }

  function queueStatsReport(reason) {
    pendingStatsDelta += 1;
    pendingReasons[reason] = (pendingReasons[reason] || 0) + 1;
    if (flushTimer) return;
    flushTimer = setTimeout(() => {
      const delta = pendingStatsDelta;
      const reasons = pendingReasons;
      pendingStatsDelta = 0;
      pendingReasons = {};
      flushTimer = null;
      if (delta > 0 && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({
          type: "CLEANFEED_REPORT_HIDDEN",
          delta,
          sessionCount,
          reasons
        }).catch(() => {});
      }
    }, 400);
  }

  function processCard(card) {
    if (!card || card.nodeType !== 1) return;
    const descriptor = extractPostDescriptor(card);
    const result = classifyPost(descriptor, effectiveSettings);
    const prevReason = hiddenElements.get(card);

    if (result.hide) {
      card.setAttribute("data-cleanfeed-hidden", "true");
      card.setAttribute("data-cleanfeed-reason", result.reason || "filtered");
      if (!prevReason) {
        hiddenElements.set(card, result.reason || "filtered");
        sessionCount += 1;
        queueStatsReport(result.reason || "filtered");
      }
    } else if (prevReason) {
      card.removeAttribute("data-cleanfeed-hidden");
      card.removeAttribute("data-cleanfeed-reason");
      hiddenElements.delete(card);
      sessionCount = Math.max(0, sessionCount - 1);
    }
  }

  function scanFeed(rootNode) {
    const scope = rootNode && rootNode.querySelectorAll ? rootNode : document;
    if (!scope || !scope.querySelectorAll) return;
    const selector = FEED_CARD_SELECTORS.join(", ");
    if (rootNode && rootNode.matches && rootNode.matches(selector)) {
      processCard(rootNode);
    }
    const cards = scope.querySelectorAll(selector);
    for (const card of cards) {
      processCard(card);
    }
    ensureFocusBanner();
  }

  function refreshAll() {
    effectiveSettings = getEffectiveSettings(rawSettings, Boolean(licenseState.isPro));
    applyRootAttributes();
    scanFeed(document);
  }

  function loadAndStart() {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(["settings", "license"], (data) => {
        if (data.settings) rawSettings = Object.assign({}, DEFAULT_SETTINGS, data.settings);
        if (data.license) licenseState = Object.assign({}, DEFAULT_LICENSE, data.license);
        refreshAll();
      });

      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "sync") return;
        if (changes.settings) {
          rawSettings = Object.assign({}, DEFAULT_SETTINGS, changes.settings.newValue);
        }
        if (changes.license) {
          licenseState = Object.assign({}, DEFAULT_LICENSE, changes.license.newValue);
        }
        refreshAll();
      });
    } else {
      refreshAll();
    }

    // Observe dynamic feed loads and LinkedIn SPA route changes
    let lastPath = location.pathname;
    const observer = new MutationObserver((mutations) => {
      if (location.pathname !== lastPath) {
        lastPath = location.pathname;
        applyRootAttributes();
        ensureFocusBanner();
      }
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            scanFeed(node);
          }
        }
      }
    });

    const startObserver = () => {
      if (!document.body) {
        requestAnimationFrame(startObserver);
        return;
      }
      observer.observe(document.body, { childList: true, subtree: true });
      refreshAll();
    };
    startObserver();
  }

  loadAndStart();
})();
