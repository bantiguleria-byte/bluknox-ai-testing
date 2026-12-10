# BluKnox — Training Material Module Live Exploration

**Date:** 2026-12-04  
**Explorer:** Playwright DOM, API & Full 37-Link Audit (`https://staging.bluknox.com/m/training-material`)  
**Tested States:** Authenticated (`/profile` sidebar → `/m/training-material`) & Unauthenticated direct visit  
**Scope:** Sidebar Entry (`Training Material`) & Standalone CMS Page (`/m/training-material`)

---

## 1. Navigation & Page Architecture

* **Sidebar Entry on `/profile` / `/change-password`:**
  * Sidebar link `Training Material` (`href="/m/training-material"`, positioned between `Change Password` and `Customer Service`).
  * **Async Modal Guard:** When authenticated with an active/multi subscription, `/profile` can pop up `Primary Subscription Notice` (`Got it`, `View in Billing`, `Close`) which intercepts clicks until dismissed.
* **Standalone Route:** `https://staging.bluknox.com/m/training-material`
  * Fetched via `GET /api/m/training-material/` (`200 OK`, signed HTML `training-material.html`).
  * Renders inside `div._richtext_1u9o1_8` → `div.features` with global header & footer (**no `<main>` landmark** and **no left Profile sidebar**).
  * **Public Accessibility:** Accessible both **logged in** and **logged out** without redirecting to `/login`.
  * **Interactivity:** Static link directory — **0** search/filter inputs, **0** embeds/iframes, and **0** content buttons.

---

## 2. Section & Link Breakdown (`div.features`)

| Section (`H3` Heading) | Link Count | Sample Items |
|---|---|---|
| `BluKnox Functions` | `19` | `Add a bookmark`, `Change offline password`, `Decrypt a ZIP file without importing data`, `Upload files`, `View text, image and PDF files within the PC app` |
| `YouTube Educational Videos` | `7` | `Chapter 1` – `Chapter 5`, `How to Protect Your Files from Ransomware and Malware`, `How To Share Sensitive Files More Securely` |
| `BluKnox in Your Daily Life` | `11` | `Viewing sensitive files securely on the phone`, `Offline access to your sensitive data`, `Transferring secure files to another PC (works across Mac and Windows PCs) quickly` |
| **Total** | **`37`** | All `37` anchor tags point to `https://bluknox.com/m/<slug>` (`target: null`, `rel: null`) |

---

## 3. Confirmed Staging & Content Bugs Discovered Live

1. **`BUG-TM-01` — Hardcoded Production Links on Staging (`37/37`):**
   * Every article link on `https://staging.bluknox.com/m/training-material` uses an absolute production URL (`https://bluknox.com/m/...`) instead of relative `/m/...` or `https://staging.bluknox.com/m/...`.
2. **`BUG-TM-02` — Staging CMS Articles Missing (`0/37` Available on Staging):**
   * Auditing `GET https://staging.bluknox.com/api/m/<slug>/` for all 37 article slugs returned **`37 × HTTP 404`** (`staging200: 0, staging404: 37`). Opening `/m/add-bookmark` on staging displays `"404 No data found — The file you’re trying to preview isn’t available."`.
3. **`BUG-TM-03` — Broken Article Link Even on Production (`decrypt-only`):**
   * Auditing `GET https://bluknox.com/api/m/<slug>/` across all 37 slugs found **`36 × HTTP 200`** and **`1 × HTTP 404`**:
     * `"Decrypt a ZIP file without importing data"` → `https://bluknox.com/m/decrypt-only` returns **HTTP `404`** even in production.

---

## 4. Suggested Playwright Locators

```typescript
const sidebarTrainingLink  = page.getByRole('link', { name: /Training Material/i }).first();
const contentContainer     = page.locator('.features');
const functionsHeading     = contentContainer.getByRole('heading', { name: 'BluKnox Functions' });
const videosHeading        = contentContainer.getByRole('heading', { name: 'YouTube Educational Videos' });
const dailyLifeHeading     = contentContainer.getByRole('heading', { name: 'BluKnox in Your Daily Life' });
const trainingLinks        = contentContainer.locator('a');
const notFoundHeading      = page.getByRole('heading', { name: /No data found/i }).or(page.getByText(/404/)).first();
```
