(function () {
  const { DEFAULT_SETTINGS, DEFAULT_LICENSE, DEFAULT_STATS, KEYWORD_PRESETS } = globalThis.CleanFeedDefaults;
  const { CHECKOUT_URL, PRICE_LABEL } = globalThis.CleanFeedConfig;

  let settings = Object.assign({}, DEFAULT_SETTINGS);
  let license = Object.assign({}, DEFAULT_LICENSE);

  const elEnabled = document.getElementById("toggle-enabled");
  const elControls = document.getElementById("controls");
  const elProBadge = document.getElementById("proBadge");
  const elProSection = document.getElementById("proSection");
  const elProPriceTag = document.getElementById("proPriceTag");
  const elUpgradeCard = document.getElementById("upgradeCard");
  const elProFooter = document.getElementById("proFooter");
  const elBuyProLink = document.getElementById("buyProLink");
  const elToggleKeyBox = document.getElementById("toggleKeyBox");
  const elLicenseBox = document.getElementById("licenseBox");
  const elLicenseInput = document.getElementById("licenseInput");
  const elActivateBtn = document.getElementById("activateBtn");
  const elLicenseStatus = document.getElementById("licenseStatus");
  const elDeactivateBtn = document.getElementById("deactivateBtn");
  const elKeywordInput = document.getElementById("keywordInput");
  const elAddKeywordBtn = document.getElementById("addKeywordBtn");
  const elPresetBar = document.getElementById("presetBar");
  const elKeywordChips = document.getElementById("keywordChips");
  const elStatTotal = document.getElementById("stat-total");
  const elStatSession = document.getElementById("stat-session");

  elBuyProLink.href = CHECKOUT_URL;
  elBuyProLink.textContent = `Get Pro — ${PRICE_LABEL.replace(" one-time", "")}`;
  elProPriceTag.textContent = PRICE_LABEL;

  function saveSettings() {
    chrome.storage.sync.set({ settings });
  }

  function renderKeywords() {
    elKeywordChips.innerHTML = "";
    const list = Array.isArray(settings.mutedKeywords) ? settings.mutedKeywords : [];
    for (const kw of list) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = kw;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "×";
      btn.title = "Remove keyword";
      btn.addEventListener("click", () => {
        if (!license.isPro) return;
        settings.mutedKeywords = settings.mutedKeywords.filter((item) => item !== kw);
        saveSettings();
        renderKeywords();
      });
      chip.appendChild(btn);
      elKeywordChips.appendChild(chip);
    }
  }

  function renderPresets() {
    elPresetBar.innerHTML = "";
    for (const [name, words] of Object.entries(KEYWORD_PRESETS)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = `+ ${name}`;
      btn.addEventListener("click", () => {
        if (!license.isPro) {
          elLicenseBox.classList.remove("hidden");
          elLicenseInput.focus();
          return;
        }
        const existing = new Set((settings.mutedKeywords || []).map((w) => w.toLowerCase()));
        for (const w of words) existing.add(w.toLowerCase());
        settings.mutedKeywords = Array.from(existing);
        saveSettings();
        renderKeywords();
      });
      elPresetBar.appendChild(btn);
    }
  }

  function renderState() {
    const isPro = Boolean(license.isPro);
    elEnabled.checked = Boolean(settings.enabled);
    elControls.classList.toggle("disabled-controls", !settings.enabled);

    elProBadge.classList.toggle("hidden", !isPro);
    elProPriceTag.classList.toggle("hidden", isPro);
    elProSection.classList.toggle("pro-locked", !isPro);
    elUpgradeCard.classList.toggle("hidden", isPro);
    elProFooter.classList.toggle("hidden", !isPro);

    document.querySelectorAll("input[data-setting]").forEach((input) => {
      const key = input.dataset.setting;
      const requiresPro = input.dataset.pro === "true";
      input.checked = Boolean(settings[key]) && (!requiresPro || isPro);
      input.disabled = requiresPro && !isPro;
    });

    elKeywordInput.disabled = !isPro;
    elAddKeywordBtn.disabled = !isPro;

    renderKeywords();
  }

  function addKeyword() {
    if (!license.isPro) return;
    const raw = (elKeywordInput.value || "").trim().toLowerCase();
    if (!raw) return;
    const list = Array.isArray(settings.mutedKeywords) ? settings.mutedKeywords : [];
    if (!list.includes(raw)) {
      settings.mutedKeywords = [...list, raw];
      saveSettings();
      renderKeywords();
    }
    elKeywordInput.value = "";
  }

  elEnabled.addEventListener("change", () => {
    settings.enabled = elEnabled.checked;
    saveSettings();
    renderState();
  });

  document.querySelectorAll("input[data-setting]").forEach((input) => {
    input.addEventListener("change", () => {
      const key = input.dataset.setting;
      settings[key] = input.checked;
      saveSettings();
    });
  });

  elAddKeywordBtn.addEventListener("click", addKeyword);
  elKeywordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addKeyword();
  });

  elToggleKeyBox.addEventListener("click", () => {
    elLicenseBox.classList.toggle("hidden");
    if (!elLicenseBox.classList.contains("hidden")) elLicenseInput.focus();
  });

  elActivateBtn.addEventListener("click", () => {
    const key = elLicenseInput.value.trim();
    elLicenseStatus.className = "status-msg";
    elLicenseStatus.textContent = "Verifying...";
    chrome.runtime.sendMessage({ type: "CLEANFEED_ACTIVATE_LICENSE", licenseKey: key }, (res) => {
      if (res && res.ok) {
        license = res.license;
        elLicenseStatus.className = "status-msg ok";
        elLicenseStatus.textContent = "Pro unlocked!";
        renderState();
      } else {
        elLicenseStatus.className = "status-msg error";
        elLicenseStatus.textContent = (res && res.error) || "Activation failed.";
      }
    });
  });

  elDeactivateBtn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CLEANFEED_DEACTIVATE_LICENSE" }, () => {
      license = Object.assign({}, DEFAULT_LICENSE);
      renderState();
    });
  });

  renderPresets();

  chrome.storage.sync.get(["settings", "license"], (data) => {
    if (data.settings) settings = Object.assign({}, DEFAULT_SETTINGS, data.settings);
    if (data.license) license = Object.assign({}, DEFAULT_LICENSE, data.license);
    renderState();
  });

  chrome.storage.local.get(["stats"], (data) => {
    const stats = Object.assign({}, DEFAULT_STATS, data.stats || {});
    elStatTotal.textContent = String(stats.totalHidden || 0);
    elStatSession.textContent = String(stats.sessionHidden || 0);
  });
})();
