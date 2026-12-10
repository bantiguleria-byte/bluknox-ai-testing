# BluKnox — Footer Quick Links Module Live Exploration

**Date:** 2026-12-06  
**Explorer:** Chrome DevTools Browser Subagent (`chrome_devtools` MCP)  
**Route Explored:** `https://staging.bluknox.com/#plans` (global `<footer>` landmark)  
**Scope:** Footer Quick Links column (`ONC Health IT Certification CHPL Listing`, `ONC Health IT Certification Mandatory Disclosures`, `Patient Data Export Format`, `Privacy Policy`), adjacent footer layout context, mobile responsiveness (`375x667`), and destination verification.

---

## 1. Exploration Coverage Checklist

| Area | Status | Notes |
|---|---|---|
| Footer container & landmark (`<footer>` / `contentinfo`) | Verified | Single `<footer>` on page |
| BluKnox brand blurb column | Verified | `BluKnox®` + tagline verified |
| Quick Links heading & 4 link items (DOM + attributes) | Verified | `href`, `target`, `rel`, classes captured |
| Strict-mode locator uniqueness (Desktop `1920x842`) | Verified | Duplicate CHPL `href` caught in `<main>` trust bar |
| Clickability & bounding boxes (Desktop `1920x842`) | Verified | All 4 links visible, clickable (`elementFromPoint` hits `<a>`) |
| Mobile responsive check (`375x667`) | Verified | `docOverflowX: false`, no wrapping/clipping/overlap |
| Destination 1: CHPL Listing (`chpl.healthit.gov`) | Verified | Opens in new tab (`_blank`), loads active listing `11826` |
| Destination 2: Mandatory Disclosures (`intellixs.com`) | Verified | Opens in new tab (`_blank`), loads static HTML (empty `<title>`) |
| Destination 3: Patient Data Export Format (`intellixs.com`) | Verified | Opens in new tab (`_blank`), loads static HTML (empty `<title>`) |
| Destination 4: Privacy Policy (`/m/privacy-policy`) | Verified (Bug) | Opens in same tab, renders `404` / `No data found` (`/api/m/privacy-policy/` -> HTTP 404) |
| Desktop screenshots captured | Verified | Saved in browser subagent session artifacts (`steps/80/media_0.png`, `steps/103/media_0.png`) |

---

## 2. Footer Container & Raw DOM Structure

### Landmark & Layout Shell
- **Container:** `<footer class="bg-[#071437] text-[#a9b8db] py-12 px-4 sm:px-10 border-t border-white/10">` (`role="contentinfo"`, `1` match on page)
- **Grid:** `.max-w-7xl.mx-auto > .ant-row` with 4 responsive columns (`ant-col-xs-24 ant-col-sm-12 ant-col-md-6`) plus bottom copyright bar:
  1. **Brand Blurb Column:** `BluKnox®` (`<span class="font-poppins text-2xl font-extrabold tracking-tight">`) + `<p class="leading-relaxed mt-2.5 text-[#a9b8db]">Secured data management &amp; sharing across all devices</p>`
  2. **Quick Links Column:** `<h3 class="text-base font-semibold text-white mb-3">Quick Links</h3>` + `<ul class="space-y-2">` with 4 `<li><a>` items
  3. **Products Column:** `<h3>Products</h3>` with 5 product links (`BluKnox Classic` `/product/ODQ=`, `BluKnox Gold` `/product/OTU=`, `BluKnox Enterprise` `/product/ODY=`, `BluKnox Healthcare Plus` `/product/ODU=`, `BluKnox API` `/product/ODc=`)
  4. **Contact Us Column:** `<h3>Contact Us</h3>` + `<address>` (`Blucygnus, Inc.`, `800 N. State St, Ste 402`, `Dover, DE 19901`, `+1 (302) 302-3454`)
  5. **Copyright Bar:** `© <a href="https://blucygnus.ai" target="_blank" rel="noopener noreferrer">Blucygnus, Inc.</a>  – All Rights Reserved`

### Raw DOM — Quick Links Column
```html
<div class="ant-col ant-col-xs-24 ant-col-sm-12 ant-col-md-6 css-198drv2" style="padding-left: 16px; padding-right: 16px;">
  <h3 class="text-base font-semibold text-white mb-3">Quick Links</h3>
  <ul class="space-y-2">
    <li>
      <a href="https://chpl.healthit.gov/#/listing/11826" target="_blank" rel="noopener noreferrer" class="text-[#a9b8db] hover:text-white hover:underline transition-colors">ONC Health IT Certification CHPL Listing</a>
    </li>
    <li>
      <a href="https://intellixs.com/html_pages/healthcare/Mandatory%20Disclosures.html" target="_blank" rel="noopener noreferrer" class="text-[#a9b8db] hover:text-white hover:underline transition-colors">ONC Health IT Certification Mandatory Disclosures</a>
    </li>
    <li>
      <a href="https://intellixs.com/html_pages/healthcare/Patient%20Data%20Export%20Format.html" target="_blank" rel="noopener noreferrer" class="text-[#a9b8db] hover:text-white hover:underline transition-colors">Patient Data Export Format</a>
    </li>
    <li>
      <a href="https://staging.bluknox.com/m/privacy-policy" class="text-[#a9b8db] hover:text-white hover:underline transition-colors">Privacy Policy</a>
    </li>
  </ul>
</div>
```

> **DOM Attribute Note:** Neither the `<h3>` heading, `<ul>`, `<li>`, nor `<a>` elements have `data-testid` or custom `aria-*` attributes.

---

## 3. Verified vs. Candidate Locators (Desktop `1920x842`)

All locators below were evaluated against the live DOM on `https://staging.bluknox.com/#plans`.

| Element | Verification Status | Document Count | Footer Count | Verified Playwright Locator | Notes / Strict-Mode Warnings |
|---|---|---|---|---|---|
| Footer Landmark | **VERIFIED** | 1 | 1 | `page.locator('footer')` / `page.getByRole('contentinfo')` | Unique semantic landmark |
| Quick Links Heading | **VERIFIED** | 1 | 1 | `page.locator('footer').getByRole('heading', { name: 'Quick Links', level: 3 })` | Unique `<h3>` on page |
| Brand Tagline | **VERIFIED** | 1 | 1 | `page.locator('footer').getByText('Secured data management & sharing across all devices')` | Unique `<p>` inside footer |
| Link 1: CHPL Listing | **VERIFIED** | 1 (by text) | 1 | `page.locator('footer').getByRole('link', { name: 'ONC Health IT Certification CHPL Listing' })` | **Warning:** `a[href="https://chpl.healthit.gov/#/listing/11826"]` matches **2** elements (`"View certification record"` in `<main>` trust bar + this footer link). Always scope inside `footer`! |
| Link 2: Mandatory Disclosures | **VERIFIED** | 1 | 1 | `page.locator('footer').getByRole('link', { name: 'ONC Health IT Certification Mandatory Disclosures' })` | Wraps onto 2 lines at desktop `1920x842` (`height: 35.09px`) |
| Link 3: Patient Data Export Format | **VERIFIED** | 1 | 1 | `page.locator('footer').getByRole('link', { name: 'Patient Data Export Format' })` | Unique in document and footer |
| Link 4: Privacy Policy | **VERIFIED** | 1 | 1 | `page.locator('footer').getByRole('link', { name: 'Privacy Policy' })` | **Warning:** `href` is absolute (`https://staging.bluknox.com/m/privacy-policy`), so `a[href="/m/privacy-policy"]` matches `0` elements |
| 404 Heading (`/m/privacy-policy`) | **VERIFIED** | 1 (on 404 view) | — | `page.getByRole('heading', { name: 'No data found', level: 2 })` | Displayed inside `div.text-center` |
| 404 Code & Message | **VERIFIED** | 1 (on 404 view) | — | `page.getByText('404', { exact: true })` / `page.getByText('The file you’re trying to preview isn’t available.')` | Zero CTA/back buttons inside 404 container |
| `href` CSS Selector Fallback | **CANDIDATE** | 1–2 | 1 | `footer a[href="https://chpl.healthit.gov/#/listing/11826"]` | Prefer role+name locators scoped to `footer` |

---

## 4. Destination, Network & Console Observations

| # | Quick Link | `href` | `target` / `rel` | Destination URL & Title | Status & Content Summary | Console / Network |
|---|---|---|---|---|---|---|
| 1 | `ONC Health IT Certification CHPL Listing` | `https://chpl.healthit.gov/#/listing/11826` | `_blank` / `noopener noreferrer` | `https://chpl.healthit.gov/#/listing/11826` (`CHPL Listing Details`) | **Loads OK.** Displays active ONC listing for BluKnox v`2.1.0` (`15.11.05.3224.INTX.02.02.1.260508`, certified `May 8, 2026`, Developer `Intellix Solutions, LLC.`, 13 certified criteria). | No errors |
| 2 | `ONC Health IT Certification Mandatory Disclosures` | `https://intellixs.com/html_pages/healthcare/Mandatory%20Disclosures.html` | `_blank` / `noopener noreferrer` | Same (`""` empty `<title>`) | **Loads OK (title missing).** Static HTML page showing Mandatory Disclosures for BluKnox v`2.1.0`, CHPL ID, Relied Upon Software (`SQLite Encryption Extension ver. 3.4.0`), and cost disclosure. | No errors |
| 3 | `Patient Data Export Format` | `https://intellixs.com/html_pages/healthcare/Patient%20Data%20Export%20Format.html` | `_blank` / `noopener noreferrer` | Same (`""` empty `<title>`) | **Loads OK (title missing).** Static HTML documentation (`Last updated 01/07/2026`) covering Single Patient Data Export (`Patient_Export_<YYYYMMDDHHMMSS>`) and Patient Population Data. | No errors |
| 4 | `Privacy Policy` | `https://staging.bluknox.com/m/privacy-policy` | *(none)* | `https://staging.bluknox.com/m/privacy-policy` (`bluknox`) | **BROKEN (404).** Opens in same tab; SPA shell loads (`200`), but main area shows `404` / `No data found` / `The file you’re trying to preview isn’t available.` | `GET /api/m/privacy-policy` (`301`) → `GET /api/m/privacy-policy/` → **404**; `GET /api/auth/profile/` → **401**; console `Failed to load resource ... 404 ()` |

### 404 Error Container DOM (`/m/privacy-policy`)
```html
<div class="w-full min-h-[60vh]">
  <div class="min-h-[60vh] w-full flex items-center justify-center px-4 py-10 sm:px-8">
    <div class="text-center">
      <p class="text-6xl sm:text-7xl font-bold text-[#1f3768]/20">404</p>
      <h2 class="mt-3 text-xl sm:text-2xl font-semibold text-[#1f3768]">No data found</h2>
      <p class="mt-2 text-sm sm:text-base text-gray-500">The file you’re trying to preview isn’t available.</p>
    </div>
  </div>
</div>
```

---

## 5. Responsive Verification (`375x667` Mobile Emulation)

Verified via Chrome DevTools mobile emulation (`375x667`, touch):
- `documentScrollWidth`: `375` (`docOverflowX: false` — no horizontal overflow).
- Quick Links column (`ant-col-xs-24`) spans `375.2px` full width.
- All 4 links render visibly without wrapping (`isWrapped: false`), without horizontal clipping (`isClippedHorizontally: false`), and without sibling overlap (`hasSiblingOverlap: false`).
- `elementFromPoint` at each link's center hits the `<a>` element directly; no floating chat/support widget obscures the footer (sticky `<header>` is `72px` at top).

---

## 6. Drift & Gaps vs. Existing Automation / Docs

1. **Missing 4th Link (`Privacy Policy`) & Staging Bug:** [quick-links-app-flow.md](./quick-links-app-flow.md), [quick-links-test-cases.md](./quick-links-test-cases.md), [FooterPage.ts](../pages/FooterPage.ts), and [quick-links.spec.ts](../tests/quick-links.spec.ts) only cover 3 links (`CHPL Listing`, `Mandatory Disclosures`, `Patient Data Export Format`) and do not include `Privacy Policy` (`https://staging.bluknox.com/m/privacy-policy`), which currently returns **404** on staging.
2. **New Tab Behavior (`target="_blank"`):** Links 1–3 open in a new tab (`target="_blank" rel="noopener noreferrer"`), whereas [quick-links.spec.ts](../tests/quick-links.spec.ts) currently checks `expect(page).toHaveURL(...)` on the original `page` instead of waiting for the popup/new tab (`page.waitForEvent('popup')`).
3. **Products Column Drift:** [FooterPage.ts](../pages/FooterPage.ts) references `BluKnox GroupShare`, which is not present in the live footer (`BluKnox Classic`, `BluKnox Gold`, `BluKnox Enterprise`, `BluKnox Healthcare Plus`, `BluKnox API`).
4. **Empty `<title>` on Intellixs Static Pages:** Both `Mandatory Disclosures.html` and `Patient Data Export Format.html` lack a `<title>` element (`""`), causing the browser tab to display the raw URL.

---

## 7. Captured Visual Artifacts
- Desktop footer (`1920x842`): `C:\Users\banti.guleria\.gemini\antigravity\brain\b203b4bf-6538-4e2f-9b6e-7bee189da0c0\.system_generated\steps\80\media_0.png`
- Desktop footer (`1602x902`): `C:\Users\banti.guleria\.gemini\antigravity\brain\b203b4bf-6538-4e2f-9b6e-7bee189da0c0\.system_generated\steps\103\media_0.png`
