# BluKnox — Stories Module Live Exploration

**Date:** 2026-12-05  
**Explorer:** Chrome DevTools Headed Browser Subagent (`faf442ee-caec-46e6-b358-8ba8c2cf1f88`)  
**Route:** `https://staging.bluknox.com/m/bluknox-in-your-daily-life`  
**API:** `GET /api/m/bluknox-in-your-daily-life/` (`200 OK`, `is_protected: false`) → `media/marketing/bluknox-stories.html`

---

## 1. Layout & Section Breakdown

### A. Navigation & Hero (`region "See BluKnox in Your World."`)
* Top navbar link **`Stories`** navigates to `/m/bluknox-in-your-daily-life` (accessible both logged in and logged out).
* **Eyebrow:** `REAL-WORLD WORKFLOWS` | **Heading (`H1`):** `See BluKnox in Your World.`
* **CTAs:**
  * `#cta-watch-hero` (`Watch the Featured Story`) → `#featured-story` (smooth anchor scroll + hash update)
  * `#cta-explore-hero` (`Explore All Stories`) → `#all-stories` (smooth anchor scroll + hash update)
* **Hero Image:** `01-hero-traveler-1200.webp` (`Business professional traveling with luggage and mobile device`).

### B. Featured Video (`region "The Traveling Professional"`, `#featured-story`)
* **Eyebrow:** `FEATURED VIDEO • BUSINESS TRAVEL` | **Heading (`H2`):** `The Traveling Professional`
* **Control:** Button `Play Peter's Story video` (overlay label `Watch Peter's Story`)
* **Bullets:** `Private files, ready anywhere`, `Work across devices`, `Less searching, more progress.`

### C. All Stories Grid (`region "More Ways BluKnox Fits Your Life."`, `#all-stories`)
* **Eyebrow:** `REAL PEOPLE. REAL WORKFLOWS` | **Heading (`H2`):** `More Ways BluKnox Fits Your Life.`
* **7 Illustrated Story Cards (`Explore Story →` / `Explore <Title> story`):**
  1. `The Marketing Executive` (`03-marketing-executive-1600.webp`)
  2. `The Pre-Sales Engineer` (`04-pre-sales-engineer-1600.webp`)
  3. `The Research Scientist` (`05-research-scientist-1600.webp`)
  4. `Complete Data Protection` (`06-complete-data-protection-1600.webp`)
  5. `The Technology Manager` (`07-technology-manager-1600.webp`)
  6. `Personal Use` (`08-personal-use-1600.webp`)
  7. `Student` (`09-student-1600.webp`)

### D. Bottom CTA (`region "Your files should fit the way you work."`)
* **Heading (`H2`):** `Your files should fit the way you work.`
* **CTA Link:** `#cta-start-trial` (`Start Free Trial` → `https://staging.bluknox.com/free-trial`)

---

## 2. Critical & Minor Defects Confirmed Live

1. **`BUG-STORIES-01` [Critical] — All Interactive Modals & Video Playback Are Dead on `/m/bluknox-in-your-daily-life`:**
   * The React host fetches `bluknox-stories.html` and injects it into the DOM, where inline `<script>` tags do **not** execute.
   * Clicking **`Play Peter's Story video`** or any of the **7 `Explore Story →`** card buttons does nothing (no dialog/modal opens, no video plays, no network call fires).
2. **`BUG-STORIES-02` [Critical] — Featured Video Shows Unconfigured Placeholder Even in Standalone HTML:**
   * Opening `bluknox-stories.html` directly reveals an unfinished developer placeholder when clicking Play:
     `"Peter's Story Video — The video URL is currently being configured. To connect your video, set const VIDEO_URL = \"https://...\"; in this HTML file."`
3. **`BUG-STORIES-03` [Minor] — Layout & Free-Trial Route Inconsistency:**
   * 7 story cards in a 3-column desktop grid leaves `Student` orphaned on row 3 (`2` empty columns).
   * Top-nav `Start Free Trial` links to `/free-trial/OTU=`, while `#cta-start-trial` links to `/free-trial`.

---

## 3. Suggested Playwright Locators

```typescript
const navStoriesLink        = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Stories' });
const heroHeading           = page.getByRole('heading', { name: 'See BluKnox in Your World.', level: 1 });
const watchHeroCta          = page.locator('#cta-watch-hero');
const exploreHeroCta        = page.locator('#cta-explore-hero');
const featuredHeading       = page.getByRole('heading', { name: 'The Traveling Professional', level: 2 });
const playFeaturedVideoBtn  = page.getByRole('button', { name: /Play Peter's Story video/i });
const allStoriesHeading     = page.getByRole('heading', { name: 'More Ways BluKnox Fits Your Life.', level: 2 });
const exploreStoryButtons   = page.locator('#all-stories').getByRole('button', { name: /Explore .* story/i });
const bottomStartTrialLink  = page.locator('#cta-start-trial');
const storyModalDialog      = page.getByRole('dialog');
```
