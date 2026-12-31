(function (root) {
  const DEFAULT_SETTINGS = {
    enabled: true,
    // Free features
    hidePromoted: true,
    hideSuggested: true,
    hideNewsSidebar: true,
    hideMessagingDock: false,
    // Pro features
    focusMode: false,
    hidePolls: false,
    hideReposts: false,
    hideCelebrations: false,
    hideSocialActivity: false,
    mutedKeywords: []
  };

  const PRO_FEATURE_KEYS = [
    "focusMode",
    "hidePolls",
    "hideReposts",
    "hideCelebrations",
    "hideSocialActivity",
    "mutedKeywords"
  ];

  const KEYWORD_PRESETS = {
    "Engagement Bait": [
      "agree?",
      "thoughts?",
      "comment below",
      "dm me",
      "drop a",
      "repost if you agree"
    ],
    "Humblebrags": [
      "humbled to announce",
      "thrilled to share",
      "excited to announce",
      "honored to be",
      "blessed to share"
    ],
    "AI Hype": [
      "10x your",
      "will replace you",
      "game changer",
      "prompt engineering",
      "chatgpt prompts"
    ]
  };

  const DEFAULT_LICENSE = {
    isPro: false,
    licenseKey: "",
    instanceId: "",
    validatedAt: 0
  };

  const DEFAULT_STATS = {
    totalHidden: 0,
    sessionHidden: 0,
    byReason: {}
  };

  function getEffectiveSettings(settings, isPro) {
    const merged = Object.assign({}, DEFAULT_SETTINGS, settings || {});
    if (isPro) return merged;
    return Object.assign({}, merged, {
      focusMode: false,
      hidePolls: false,
      hideReposts: false,
      hideCelebrations: false,
      hideSocialActivity: false,
      mutedKeywords: []
    });
  }

  const exportsObj = {
    DEFAULT_SETTINGS,
    PRO_FEATURE_KEYS,
    KEYWORD_PRESETS,
    DEFAULT_LICENSE,
    DEFAULT_STATS,
    getEffectiveSettings
  };

  root.CleanFeedDefaults = exportsObj;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
