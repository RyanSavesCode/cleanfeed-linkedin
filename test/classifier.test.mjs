import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const defaults = require("../src/defaults.js");
const { classifyPost, normalizeKeywords } = require("../src/classifier.js");

const { DEFAULT_SETTINGS, getEffectiveSettings } = defaults;

test("master disabled switch allows everything", () => {
  const settings = Object.assign({}, DEFAULT_SETTINGS, { enabled: false });
  const res = classifyPost({ metaLabels: ["Promoted"], bodyText: "Buy now" }, settings);
  assert.equal(res.hide, false);
});

test("hides Promoted and localized Sponsored posts on free tier", () => {
  const free = getEffectiveSettings(DEFAULT_SETTINGS, false);
  assert.deepEqual(
    classifyPost({ metaLabels: ["Promoted"], bodyText: "Enterprise SaaS" }, free),
    { hide: true, reason: "promoted" }
  );
  assert.deepEqual(
    classifyPost({ metaLabels: ["Sponsorisé"], bodyText: "Offre spéciale" }, free),
    { hide: true, reason: "promoted" }
  );
  assert.deepEqual(
    classifyPost({ isAdComponent: true, bodyText: "Ad" }, free),
    { hide: true, reason: "promoted" }
  );
});

test("hides Suggested and Recommended clutter on free tier", () => {
  const free = getEffectiveSettings(DEFAULT_SETTINGS, false);
  assert.equal(
    classifyPost({ headerText: "Suggested", bodyText: "Random viral post" }, free).reason,
    "suggested"
  );
  assert.equal(
    classifyPost({ metaLabels: ["Jobs recommended for you"] }, free).reason,
    "suggested"
  );
});

test("does not hide normal organic posts", () => {
  const free = getEffectiveSettings(DEFAULT_SETTINGS, false);
  const res = classifyPost(
    {
      metaLabels: ["2h", "Edited"],
      headerText: "",
      bodyText: "Here is a breakdown of how we reduced p99 latency by 40%."
    },
    free
  );
  assert.equal(res.hide, false);
});

test("gates Pro features off when isPro is false", () => {
  const raw = Object.assign({}, DEFAULT_SETTINGS, {
    focusMode: true,
    hidePolls: true,
    hideReposts: true,
    hideCelebrations: true,
    hideSocialActivity: true,
    mutedKeywords: ["humbled to announce"]
  });
  const free = getEffectiveSettings(raw, false);

  assert.equal(free.focusMode, false);
  assert.equal(classifyPost({ hasPoll: true }, free).hide, false);
  assert.equal(classifyPost({ headerText: "Alex reposted this" }, free).hide, false);
  assert.equal(classifyPost({ bodyText: "I am humbled to announce my new role" }, free).hide, false);
});

test("applies Pro filters when isPro is true", () => {
  const raw = Object.assign({}, DEFAULT_SETTINGS, {
    hidePolls: true,
    hideReposts: true,
    hideCelebrations: true,
    hideSocialActivity: true,
    mutedKeywords: ["Humbled to announce", "agree?"]
  });
  const pro = getEffectiveSettings(raw, true);

  assert.equal(classifyPost({ hasPoll: true }, pro).reason, "poll");
  assert.equal(classifyPost({ headerText: "Sam reposted this" }, pro).reason, "repost");
  assert.equal(classifyPost({ headerText: "Taylor liked this" }, pro).reason, "social_activity");
  assert.equal(
    classifyPost({ bodyText: "Congratulate Jordan on starting a new position!" }, pro).reason,
    "celebration"
  );
  assert.deepEqual(
    classifyPost({ bodyText: "I'm HUMBLED TO ANNOUNCE I joined Acme Corp." }, pro),
    { hide: true, reason: "keyword", detail: "humbled to announce" }
  );
});

test("normalizeKeywords deduplicates and trims cleanly", () => {
  assert.deepEqual(
    normalizeKeywords(["  Agree? ", "agree?", "", "  DM   me "]),
    ["agree?", "dm me"]
  );
});
