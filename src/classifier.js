(function (root) {
  const PROMOTED_LABELS = new Set([
    "promoted",
    "sponsored",
    "anuncio",
    "anzeige",
    "sponsorisé",
    "promovido",
    "sponsorizzato",
    "gepromoot"
  ]);

  const SUGGESTED_PATTERNS = [
    /^suggested$/i,
    /^recommended for you$/i,
    /^jobs recommended for you$/i,
    /^people you may know$/i,
    /^pages you may like$/i,
    /^try premium/i,
    /^grow your business/i
  ];

  const REPOST_PATTERNS = [
    /\breposted this\b/i,
    /\bshared this\b/i
  ];

  const SOCIAL_ACTIVITY_PATTERNS = [
    /\bliked this\b/i,
    /\bloves this\b/i,
    /\bcelebrates this\b/i,
    /\bfinds this insightful\b/i,
    /\bsupports this\b/i,
    /\bcommented on this\b/i,
    /\bfollows\b/i
  ];

  const CELEBRATION_PATTERNS = [
    /\bstarting a new position\b/i,
    /\bwork anniversary\b/i,
    /\bcongratulate\b.*\bon\b/i,
    /\bhappy work anniversary\b/i,
    /\bcelebrating \d+ years\b/i
  ];

  function normalize(text) {
    return (text || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function normalizeKeywords(keywords) {
    if (!Array.isArray(keywords)) return [];
    const seen = new Set();
    const result = [];
    for (const raw of keywords) {
      const cleaned = normalize(raw);
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        result.push(cleaned);
      }
    }
    return result;
  }

  /**
   * Pure classifier for a LinkedIn feed card.
   * Accepts an extracted post descriptor so it can run both in the DOM and in Node unit tests.
   *
   * @param {Object} post
   * @param {string[]} [post.metaLabels] - Short sub-description / header badge strings
   * @param {string} [post.headerText] - Social context header (e.g. "Jane Doe liked this")
   * @param {string} [post.bodyText] - Main post body text
   * @param {boolean} [post.hasPoll] - Whether the card contains a poll widget
   * @param {boolean} [post.isAdComponent] - Whether the card matches a known ad/promo container
   * @param {Object} settings - Effective settings (already gated by isPro)
   * @returns {{ hide: boolean, reason: string | null, detail?: string }}
   */
  function classifyPost(post, settings) {
    if (!settings || !settings.enabled) {
      return { hide: false, reason: null };
    }

    const metaLabels = Array.isArray(post.metaLabels) ? post.metaLabels : [];
    const headerText = (post.headerText || "").trim();
    const bodyText = (post.bodyText || "").trim();

    if (settings.hidePromoted) {
      if (post.isAdComponent) {
        return { hide: true, reason: "promoted" };
      }
      for (const label of metaLabels) {
        const clean = normalize(label);
        if (PROMOTED_LABELS.has(clean)) {
          return { hide: true, reason: "promoted" };
        }
      }
    }

    if (settings.hideSuggested) {
      const candidates = [headerText, ...metaLabels];
      for (const text of candidates) {
        const clean = (text || "").replace(/\s+/g, " ").trim();
        if (!clean) continue;
        for (const pattern of SUGGESTED_PATTERNS) {
          if (pattern.test(clean)) {
            return { hide: true, reason: "suggested" };
          }
        }
      }
    }

    if (settings.hidePolls && post.hasPoll) {
      return { hide: true, reason: "poll" };
    }

    if (settings.hideReposts && headerText) {
      for (const pattern of REPOST_PATTERNS) {
        if (pattern.test(headerText)) {
          return { hide: true, reason: "repost" };
        }
      }
    }

    if (settings.hideSocialActivity && headerText) {
      for (const pattern of SOCIAL_ACTIVITY_PATTERNS) {
        if (pattern.test(headerText)) {
          return { hide: true, reason: "social_activity" };
        }
      }
    }

    if (settings.hideCelebrations) {
      const combined = `${headerText} ${bodyText}`;
      for (const pattern of CELEBRATION_PATTERNS) {
        if (pattern.test(combined)) {
          return { hide: true, reason: "celebration" };
        }
      }
    }

    const keywords = normalizeKeywords(settings.mutedKeywords);
    if (keywords.length > 0) {
      const haystack = normalize(`${headerText} ${bodyText}`);
      for (const kw of keywords) {
        if (haystack.includes(kw)) {
          return { hide: true, reason: "keyword", detail: kw };
        }
      }
    }

    return { hide: false, reason: null };
  }

  const exportsObj = {
    classifyPost,
    normalizeKeywords,
    PROMOTED_LABELS
  };

  root.CleanFeedClassifier = exportsObj;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exportsObj;
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
