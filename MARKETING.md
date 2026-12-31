# CleanFeed for LinkedIn — Complete Launch & Marketing Playbook

## 1. The Passive Growth Engine (How This Makes Money Without Daily Work)
Your goal is **not** to become a full-time marketer. Your goal is to do a **one-time 2-week launch push** so that **Chrome Web Store SEO** takes over and sends free installs every day on autopilot:

1. **Chrome Web Store search** ranks extensions on three signals: exact-match title/description keywords, install velocity, and average star rating.
2. **Free core blocker** drives installs and 5-star reviews.
3. **In-popup $4.99 Pro upgrade** (Lemon Squeezy handles checkout, license keys, and global VAT/sales tax automatically) converts ~3–5% of active users.
   - At $4.99, Lemon Squeezy takes ~5% + $0.50 → you keep **~$4.24/sale**.
   - Once you pass 500+ weekly active users, A/B test **$6.99 or $8.99 one-time** (conversion usually drops <10% while revenue rises 40–70%).

---

## 2. Step-by-Step Setup & Launch Checklist

### Step 1: Turn on Free Hosting + Payments (30 mins)
- **GitHub Pages:** In `RyanSavesCode/cleanfeed-linkedin` → **Settings → Pages** → Deploy from branch `main` (or `master`), folder `/docs`.
  - Landing page: `https://ryansavescode.github.io/cleanfeed-linkedin/`
  - Privacy Policy URL (required by Chrome Web Store): `https://ryansavescode.github.io/cleanfeed-linkedin/privacy.html`
- **Lemon Squeezy:** Create a **$4.99 one-time** product called **CleanFeed Pro**, enable **Generate license keys** (limit 5 activations/key), and paste the checkout URL into `src/config.js` and `docs/index.html`.
- Remove the `CLEANFEED-DEV-PRO` test key in `src/background.js`, run `npm run package`, and upload `dist/cleanfeed-linkedin-v1.0.0.zip` to the Chrome Web Store ($5 one-time dev fee).
- Upload the 3 ready-made images in `store-assets/` (`screenshot-1-before-after-1280x800.png`, `screenshot-2-pro-filters-1280x800.png`, `promo-tile-440x280.png`).

### Step 2: Chrome Web Store Listing Copy (Copy-Paste)
- **Title:** `CleanFeed for LinkedIn — Hide Ads & Clutter`
- **Short Summary:** `Hide LinkedIn promoted posts, suggested clutter, and news sidebar. Mute keywords and enable Focus Mode with Pro.`
- **Full Description:**
  > Clean up your LinkedIn feed in one click. CleanFeed for LinkedIn automatically hides promoted posts, sponsored ads, suggested clutter, and the LinkedIn News sidebar — 100% locally in your browser with zero tracking.
  >
  > **Free Forever:**
  > - Hide Promoted & Sponsored posts (works across multiple languages)
  > - Hide "Suggested" and "Recommended for you" feed clutter
  > - Hide the LinkedIn News & Puzzles right sidebar
  > - Optional toggle to hide the Messaging overlay dock
  > - Live counter of blocked distractions
  >
  > **Optional Pro ($4.99 one-time, no subscription):**
  > - Focus Mode: hide the entire home feed while keeping Search, Jobs, and Messages accessible
  > - Custom keyword & phrase muting (e.g., "humbled to announce", "agree?", "DM me")
  > - 1-click preset mute packs (Engagement Bait, Humblebrags, AI Hype)
  > - Hide polls, reposts, work anniversaries, and "liked/commented by" second-degree posts
  >
  > **Privacy First:**
  > CleanFeed runs entirely on your device. No account required, no analytics, and no LinkedIn data ever leaves your browser.

---

## 3. Ready-to-Paste Launch Posts (Week 1)

Post these once your Chrome Web Store link is live. Always attach `store-assets/screenshot-1-before-after-1280x800.png` (or a 10-second screen recording of promoted posts vanishing).

### Post A — Reddit (`r/LinkedInLunatics` — highest viral potential)
**Title:** `I got tired of "humbled to announce" and Promoted posts, so I built a Chrome extension that auto-hides them`

**Body:**
> I still need LinkedIn for job searching and DMs, so I couldn't just delete it — I just wanted the feed noise gone.
>
> Built a lightweight Manifest V3 Chrome extension (**CleanFeed for LinkedIn**):
> - **Free:** auto-hides Promoted/Sponsored posts, "Suggested" clutter, and the LinkedIn News/Puzzles sidebar.
> - **Optional $4.99 one-time Pro:** custom keyword muting (comes with 1-click *Humblebrags* and *Engagement Bait* mute packs) + Focus Mode to wipe the home feed completely while keeping Search/Jobs/Messages.
>
> Runs 100% locally, zero tracking, no account needed. Link: [YOUR_CWS_LINK]
>
> What phrases should I add to the default mute packs?

*(Why this works: asking "what phrases should I add?" drives comments, which pushes the post up Reddit's algorithm naturally.)*

### Post B — Reddit (`r/productivity` & `r/chrome_extensions`)
**Title:** `Built a Manifest V3 extension to turn LinkedIn into a distraction-free work tool (hides ads, suggested posts & optional Focus Mode)`

**Body:**
> Sharing a small side project I built for anyone who has to use LinkedIn for work/recruiting but hates getting sucked into the feed.
>
> CleanFeed strips Promoted posts, Suggested clutter, and the News sidebar for free (100% client-side, no tracking). There's also an optional $4.99 one-time Pro unlock for Focus Mode (hides the home feed completely) and custom keyword muting.
>
> Chrome Web Store: [YOUR_CWS_LINK]
> Landing page / demo: https://ryansavescode.github.io/cleanfeed-linkedin/
>
> Happy to take feedback or selector bug reports!

### Post C — Hacker News (`Show HN`)
**Title:** `Show HN: CleanFeed – Manifest V3 extension to hide LinkedIn ads and engagement bait`

**First comment:**
> Hey HN — I built CleanFeed because I still need LinkedIn for DMs and job search, but the feed has become mostly promoted posts, "Suggested" viral threads, and engagement bait.
>
> Architecture: zero external dependencies, Manifest V3, pure local DOM/ARIA classifier with no remote code and no analytics. Free core blocker hides Promoted/Suggested posts and the News sidebar; an optional $4.99 one-time license key unlocks Focus Mode and custom keyword muting.
>
> Live store listing: [YOUR_CWS_LINK]
> Repo: https://github.com/RyanSavesCode/cleanfeed-linkedin

### Post D — LinkedIn itself (ironic hook)
> I built a tiny Chrome extension that hides "Promoted" posts, "Suggested" clutter, and the LinkedIn News sidebar — plus lets you mute phrases like *"humbled to announce"* and *"Agree?"*.
>
> Core blocker is free and runs 100% locally (zero tracking).
>
> Link in the first comment if you want a quieter feed.

*(Putting the link in the first comment avoids LinkedIn's outbound-link reach penalty.)*

### Post E — Product Hunt (Launch Tue–Thu at 12:01 AM PT)
- **Tagline:** `Hide LinkedIn promoted posts, clutter & buzzwords`
- **Gallery:** Upload `screenshot-1-before-after-1280x800.png` first, then `screenshot-2-pro-filters-1280x800.png`.

---

## 4. Weeks 2–4: Turning Launch Traffic into Passive Compounding
1. **Get your first 10–15 five-star reviews:** Ask friends/early users who like the extension to leave a quick Chrome Web Store review. Reviews are the single strongest lever for ranking top-5 in CWS search.
2. **Add an in-popup review nudge (v1.1):** Once `stats.totalHidden >= 50`, display a subtle dismissible banner: *"CleanFeed has blocked 50+ distractions — leave a 5-second rating?"*
3. **Optional small paid test ($100–$200 max, only after organic conversion is proven):** Run exact-match Google Search ads on `"hide linkedin promoted posts"` and `"linkedin ad blocker"` *only if* your CWS listing converts >3% to Pro — otherwise stick to 100% organic CWS SEO.
4. **Clone the exact engine for a portfolio:** Once CleanFeed is live and generating sales, reuse the same MV3 popup + Lemon Squeezy license code for **YouTube Shorts/Sidebar Cleaner**, **X/Twitter Ad & Blue-Check Cleaner**, and **Reddit Promoted Cleaner**. Three to five small ranked extensions compound much more reliably than betting everything on one.
