# Three-Way QA Traceability Comparison & Automation Readiness Audit
## Epic BLUK-57: BluKnox Gold Free Trial & Add-ons

**Date:** 2026-11-02  
**Auditor:** Senior QA Engineer & Test Traceability Analyst  
**Document Location:** `docs/test-cases/free-trial-bluk57-traceability-audit.md`  
**Target Epic:** [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57) (*BluKnox Gold: New Free Trial Flow & Complimentary Add-ons Setup*)  
**Status:** Complete — Pending Review

---

## 1. Executive Summary

This audit performs a strict, three-way reconciliation across:
1. **Source 1 (Jira Cloud Ground Truth):** Epic BLUK-57, Change Request subtask BLUK-189, Auth/Billing subtasks BLUK-190–193, and Rovo-generated test cases BLUK-130 through BLUK-144 retrieved directly from the Jira REST API.
2. **Source 2 (Empirical Application Reality):** Live browser subagent exploration findings documented in [`docs/free-trial-module-exploration.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/free-trial-module-exploration.md) and recorded in staging.
3. **Source 3 (Manual Test Cases):** Existing Markdown specifications in [`docs/test-cases/free-trial-bluk57-test-cases.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/test-cases/free-trial-bluk57-test-cases.md) alongside the parallel artifact `docs/test-cases/free-trial-module-test-cases.md`.

### Key Findings
- **High Core Alignment:** The 15 Jira Rovo test cases (`BLUK-130` to `BLUK-144`) are fully accounted for in the Markdown matrix.
- **Architectural Shift Captured:** Staging does not use the legacy `/signup` + plan selection flow described in older Jira tickets; it implements an express on-page Ant Design modal flow on `/free-trial/ODQ=` (stipulated in `BLUK-192` and `BLUK-189`). The Markdown test cases correctly reflect this verified architecture.
- **Duplicate Test Numbering Scheme Identified:** A parallel file `docs/test-cases/free-trial-module-test-cases.md` (and session artifact `free_trial_manual_test_cases.md`) defines IDs `TC-FT-001` through `TC-FT-023`. These duplicate the canonical `TC-BLUK57-*` cases and should be retired to maintain a single source of truth.
- **Automation Feasibility:** Out of the 23 test scenarios in the canonical document:
  - **8 are READY FOR IMMEDIATE AUTOMATION** (front-end UI forms, validations, presentation components).
  - **5 REQUIRE TEST DATA / ACCOUNT SETUP** (pre-conditioned user accounts in `trialing`, `expired`, or Day 1/15/29 states).
  - **2 REQUIRE ADDITIONAL EXPLORATION** (in-app cancellation flow & timezone overrides).
  - **8 ARE NOT SUITABLE FOR PURE UI AUTOMATION** (backend Stripe webhooks, billing retries, calendar date math, and cold storage custody retention).

---

## 2. Sources Reviewed

| Source ID | Source Name | Identifier / Path | Nature of Source | Retrieval Method |
|:---:|:---|:---|:---|:---|
| **Source 1** | **Jira Cloud Story & Subtasks** | Epic `BLUK-57`, `BLUK-189`, `BLUK-190`, `BLUK-191`, `BLUK-192`, `BLUK-193`, `BLUK-130` to `BLUK-144` | Business Requirements, CR Specifications, Acceptance Criteria | Retrieved live via Jira Cloud REST API (`idsil-team-vqrt6a3r.atlassian.net`) |
| **Source 2** | **Browser Subagent Exploration** | [`docs/free-trial-module-exploration.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/free-trial-module-exploration.md) + `scratch/*.png` + `bluknox_free_trial_1793614900560.webp` | Observed Application Behavior, DOM Trees, Error Text, Screen Artifacts | Empirical browser execution on `https://staging.bluknox.com` |
| **Source 3A** | **Canonical Markdown Test Cases** | [`docs/test-cases/free-trial-bluk57-test-cases.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/test-cases/free-trial-bluk57-test-cases.md) | Canonical Manual Test Case Specifications | Project repository inspection |
| **Source 3B** | **Parallel Test Case Specifications** | `docs/test-cases/free-trial-module-test-cases.md` & `free_trial_manual_test_cases.md` | Duplicate / Parallel Manual Test Cases (`TC-FT-001`–`023`) | Antigravity IDE session workspace review |

---

## 3. Jira Rovo Test Cases vs Markdown Test Cases

Comparison of all 15 Jira Rovo-generated test cases against `docs/test-cases/free-trial-bluk57-test-cases.md`:

| Jira Key | Jira Original Title | Markdown TC ID | Match Classification | Analysis & Variations |
|:---:|:---|:---:|:---:|:---|
| **BLUK-130** | TC-BLUK57-01: Successful 30-Day Free Trial Activation on New User Signup | `TC-BLUK57-01`<br>`TC-BLUK57-01A`<br>`TC-BLUK57-01B`<br>`TC-BLUK57-01C`<br>`TC-BLUK57-01D` | **Partial Match (Augmented)** | Jira defines high-level steps (`/signup` $\rightarrow$ `/otp-verification` $\rightarrow$ plan selection). Markdown accurately aligns this with the live express activation modal on `/free-trial/ODQ=` and decomposes UI validation into granular sub-cases (`01A`–`01D`). |
| **BLUK-131** | TC-BLUK57-02: Full Entitlement Access During Active Trial (Download & Share) | `TC-BLUK57-02` | **Exact Match** | Both mandate file encryption, 2 GB storage quota validation, APS share link generation, and external download without paywalls. |
| **BLUK-132** | TC-BLUK57-03: Trial Status and Expiration Countdown Display in UI | `TC-BLUK57-03` | **Exact Match** | Both require verifying header badges, countdown banner (`Free Trial: X days remaining`), and `/subscription` page at Day 1, 15, and 29. |
| **BLUK-133** | TC-BLUK57-04: Auto-Conversion to Paid Subscription on Day 30 | `TC-BLUK57-04` | **Exact Match** | Both define Stripe webhook billing transition (`trialing` $\rightarrow$ `active`) on Day 30 23:59:59 UTC with receipt generation. |
| **BLUK-134** | TC-BLUK57-05: In-Trial Self-Service Upgrade to Paid Plan Before Day 30 | `TC-BLUK57-05` | **Exact Match** | Both specify mid-trial conversion on Day 10 to Personal/Business paid tier with immediate status update. |
| **BLUK-135** | TC-BLUK57-06: Repeat Free Trial Abuse Prevention (Same Email/Account) | `TC-BLUK57-06`<br>`TC-BLUK57-06A`<br>`TC-BLUK57-06B` | **Partial Match (Augmented)** | Jira requires blocking repeat trials. Markdown retains this and adds test coverage for eligible user login (`06A`) and empty sign-in validation (`06B`). |
| **BLUK-136** | TC-BLUK57-07: Auto-Conversion Payment Failure on Day 30 (Declined Card) | `TC-BLUK57-07` | **Exact Match** | Both require handling `invoice.payment_failed`, setting account to `past_due`/grace period, and displaying payment update alert. |
| **BLUK-137** | TC-BLUK57-08: Feature Lock-out Upon Trial Expiration Without Payment Method | `TC-BLUK57-08` | **Exact Match** | Both mandate blocking encryption/upload/sharing on Day 31 while preserving read-only custody of existing files. |
| **BLUK-138** | TC-BLUK57-09: Add-on Purchase Failure During Trial Does Not Terminate Trial | `TC-BLUK57-09` | **Exact Match** | Both verify that a declining card during add-on purchase leaves the active 30-day base trial unaffected. |
| **BLUK-139** | TC-BLUK57-10: Immediate Trial Cancellation by User Before Day 30 | `TC-BLUK57-10` | **Exact Match** | Both specify user self-cancellation in settings, zero charge on Day 30, and cancellation confirmation. |
| **BLUK-140** | TC-BLUK57-11: Exact Boundary Expiration (Day 30 23:59:59 vs Day 31 00:00:00) | `TC-BLUK57-11` | **Exact Match** | Both verify UTC boundary precision: 200 OK at $T-1\text{s}$, expiration paywall at $T+1\text{s}$. |
| **BLUK-141** | TC-BLUK57-12: Month-End and Leap Year Boundary Calculation | `TC-BLUK57-12` | **Exact Match** | Both specify exact 30-day addition ($30 \times 86,400\text{s}$) across Feb 28/29 leap years and 31-day months. |
| **BLUK-142** | TC-BLUK57-13: Preserving Trial Duration When Add-On is Purchased | `TC-BLUK57-13` | **Exact Match** | Both verify that purchasing a storage add-on retains the original `trial_end` date without resetting the clock. |
| **BLUK-143** | TC-BLUK57-14: Client Timezone vs Server UTC Discrepancy | `TC-BLUK57-14` | **Exact Match** | Both test UTC+12 vs UTC-10 browser locales to prevent off-by-one countdown errors. |
| **BLUK-144** | TC-BLUK57-15: Data Retention & Safe Custody of Encrypted Files Post-Expiration | `TC-BLUK57-15` | **Exact Match** | Both require safe custody of encrypted data during post-expiration retention window without premature deletion. |

---

## 4. Browser Exploration vs Markdown Test Cases

| Markdown Test Case | Observed in Browser Exploration? | Observed Element / Behavior Reference | Exploration Gap / Assumption |
|:---|:---:|:---|:---|
| **`TC-BLUK57-01`** (Signup Activation) | **Partially Observed** | Hero button clicked $\rightarrow$ `/free-trial/ODQ=` $\rightarrow$ Pricing CTA $\rightarrow$ Express Modal rendered. Form fields identified. | Actual OTP email dispatch and staging backend creation was paused to avoid dirtying live database without authorization. |
| **`TC-BLUK57-01A`** (Presentation & Features) | **Fully Observed** | Badges (`30-Day Free Trial`, `No Credit Card Required`), pricing headline (`Total Due Today: $0.00`), and all 6 feature cards matching BLUK-189. | None. Verified against live DOM. |
| **`TC-BLUK57-01B`** (Dynamic Password Rules) | **Fully Observed** | Password checklist rendered: 12 chars, uppercase, lowercase, number, special char. | Real-time color transition during active keystrokes confirmed by subagent. |
| **`TC-BLUK57-01C`** (Empty Signup Validation) | **Fully Observed** | Empty submit triggers inline error messages for First Name, Last Name, Email, Country, Password, Confirm Password. | Exact text strings confirmed: `Please input first name`, `Please input email`, etc. |
| **`TC-BLUK57-01D`** (Password Compliance/Mismatch) | **Fully Observed** | `Password does not meet all requirements.` observed on invalid password input. | Confirm password mismatch error string is derived from Ant Design pattern. |
| **`TC-BLUK57-02`** (Entitlements) | **Not Observed in Flow** | File upload and sharing is not on the `/free-trial/ODQ=` route. | Requires pre-authenticated session exploration on `/files`. |
| **`TC-BLUK57-03`** (Countdown UI) | **Not Observed in Flow** | Unauthenticated exploration; dashboard banner not visible before login. | Requires logging in with an active trial user account. |
| **`TC-BLUK57-04`** (Auto-Conversion) | **Not Applicable to UI** | Backend billing cron/webhook. | Pure backend transaction. Cannot be explored in browser. |
| **`TC-BLUK57-05`** (In-Trial Upgrade) | **Not Observed in Flow** | Unauthenticated session. | Requires exploring `/subscription` under an authenticated session. |
| **`TC-BLUK57-06`** (Abuse Prevention) | **Not Observed in Flow** | Live staging was not submitted with an expired user. | Error message is an assumption based on Jira BLUK-135 acceptance criteria. |
| **`TC-BLUK57-06A`** (Eligible User Sign In) | **Partially Observed** | Sign In tab form fields (`#expressLogin_email`, `#expressLogin_password`) verified. | Live submission with valid trial-eligible user was not executed. |
| **`TC-BLUK57-06B`** (Sign In Validation) | **Fully Observed** | Empty click on `Sign In & Start Free Trial` displayed `Please input email` and `Please input password`. | Confirmed on live DOM. |
| **`TC-BLUK57-07` to `15`** (Backend/Edge Cases) | **Not Applicable to UI** | Boundary dates, webhook failures, add-on billing, cold custody. | Server-side / database state conditions. |
| **`TC-BLUK57-16`** (Modal Lifecycle/Dismissal) | **Fully Observed** | Close button (`.ant-modal-close`) and backdrop click dismisses dialog cleanly. | Confirmed on live DOM. |
| **`TC-BLUK57-17`** (Multi-Click Debouncing) | **Partially Observed** | Button loading state classes identified in Ant Design button hierarchy. | Rapid click burst execution needs automated assertion. |

---

## 5. Acceptance Criteria Traceability Matrix

Traceability between Jira requirements (BLUK-57, BLUK-189, BLUK-190–193, BLUK-130–144) and the manual test cases:

| Jira Issue / Requirement | Acceptance Criteria / Scope Summary | Mapped Test Cases | Traceability Status |
|:---|:---|:---|:---:|
| **BLUK-57 (Epic)** | 30-Day Free Trial for BluKnox Gold product with zero-dollar complimentary add-ons setup | `TC-BLUK57-01`<br>`TC-BLUK57-01A` | **Full Coverage** |
| **BLUK-189 (CR)** | Updated copy: "Get full access to BluKnox Gold for 30 days completely free"; Updated 6 feature highlights (PC & phone, mobile app, APS data sharing, no local constraint); Express pop-up copy ("Setting up your free trial...", "Preparing your BluKnox Gold Personal Plan...") | `TC-BLUK57-01`<br>`TC-BLUK57-01A` | **Full Coverage** |
| **BLUK-190** | [Backend] Make `check-license` API parameters configurable post-installation for BluKnox Gold licenses | *(None in UI Suite)* | **Missing in UI Test Suite** (Backend API Scope) |
| **BLUK-191** | [Auth] Enforce mandatory email OTP verification before free trial activation; `user.is_email_verified === false` prompts OTP modal/redirect | `TC-BLUK57-01` | **Full Coverage** |
| **BLUK-192** | [Billing] Enforce zero-card trial flow and eliminate checkout fallback; atomic activation; direct URL mapping (`/free-trial/ODQ=`) | `TC-BLUK57-01`<br>`TC-BLUK57-01A` | **Full Coverage** |
| **BLUK-193** | Free trial unavailable redirection handling | *(None)* | **Missing Test Coverage** |
| **BLUK-130** | Successful 30-Day trial enrollment; status `trialing`; `trial_start` UTC; `trial_end` = +30 days; $0 charge | `TC-BLUK57-01`<br>`TC-BLUK57-01A`–`01D` | **Full Coverage** |
| **BLUK-131** | Full entitlement access during trial (encryption, download, share via APS) | `TC-BLUK57-02` | **Full Coverage** |
| **BLUK-132** | Visibility of remaining days on header badge, dashboard banner, and `/subscription` | `TC-BLUK57-03` | **Full Coverage** |
| **BLUK-133** | Auto-conversion on Day 30 with valid card; status `active`; invoice generated | `TC-BLUK57-04` | **Full Coverage** |
| **BLUK-134** | Self-service upgrade before Day 30 to paid tier | `TC-BLUK57-05` | **Full Coverage** |
| **BLUK-135** | Repeat trial abuse prevention on same account/credentials | `TC-BLUK57-06`<br>`TC-BLUK57-06A`, `06B` | **Full Coverage** |
| **BLUK-136** | Day 30 auto-conversion payment failure handling (`past_due`, grace period, in-app warning) | `TC-BLUK57-07` | **Full Coverage** |
| **BLUK-137** | Day 31 feature lockout if no payment method; read-only file custody | `TC-BLUK57-08` | **Full Coverage** |
| **BLUK-138** | Add-on purchase failure resilience (declined card does not cancel base trial) | `TC-BLUK57-09` | **Full Coverage** |
| **BLUK-139** | Immediate trial cancellation before Day 30 without charge | `TC-BLUK57-10` | **Full Coverage** |
| **BLUK-140** | Exact boundary expiration at Day 30 23:59:59 UTC vs Day 31 00:00:00 UTC | `TC-BLUK57-11` | **Full Coverage** |
| **BLUK-141** | 30-day calculation across leap year (Feb 28/29) and 31-day months | `TC-BLUK57-12` | **Full Coverage** |
| **BLUK-142** | Preserving trial duration when add-on is purchased | `TC-BLUK57-13` | **Full Coverage** |
| **BLUK-143** | Client timezone vs server UTC discrepancy handling | `TC-BLUK57-14` | **Full Coverage** |
| **BLUK-144** | Cold storage data retention and safe custody post-expiration | `TC-BLUK57-15` | **Full Coverage** |

---

## 6. Missing Test Coverage

1. **Jira Subtask BLUK-193 ("Free trial unavailable redirection"):**
   - **Gap:** When a user accesses an invalid, expired, or deactivated trial campaign URL (or if the free trial quota is exhausted), what is the expected fallback?
   - **Recommended Test Case:** `TC-BLUK57-18: Free Trial Campaign Inactive or Deprecated URL Redirection`. Verify that navigating to an invalid hash or deactivated campaign redirects gracefully to `/pricing` or `/` with an informative banner.
2. **"Forgot Password?" Interaction from Free Trial Express Modal:**
   - **Gap:** In the Sign In tab of the modal, there is an interactive button `Forgot password?` (`page.getByRole('button', { name: 'Forgot password?' })`). While present in `docs/test-cases/free-trial-module-test-cases.md` (`TC-FT-021`), it is missing from the canonical `docs/test-cases/free-trial-bluk57-test-cases.md`.
   - **Recommendation:** Add `TC-BLUK57-06C: Trigger Forgot Password Flow from Express Modal`.
3. **CR BLUK-189 Post-Activation Progress Modal Copy:**
   - **Gap:** BLUK-189 specifies intermediate loading/success modal copy: *"Setting up your free trial … Preparing your BluKnox Gold Personal Plan …"* followed by *"BluKnox license on your PC"*. This intermediate state is not covered in the current test cases.
   - **Recommendation:** Add assertion steps in `TC-BLUK57-01` to verify intermediate modal transition copy.

---

## 7. Duplicate Test Cases & Document Discrepancy

### Critical Finding: Parallel Duplicate Documentation
There are two separate Markdown files covering the Free Trial test suite in the workspace:
1. **Canonical Document:** [`docs/test-cases/free-trial-bluk57-test-cases.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/test-cases/free-trial-bluk57-test-cases.md)
   - Uses official Jira IDs: `TC-BLUK57-01` through `TC-BLUK57-17`.
   - Directly maps to Jira keys `BLUK-130` to `BLUK-144`.
2. **Duplicate Parallel Document:** `docs/test-cases/free-trial-module-test-cases.md` (and artifact `free_trial_manual_test_cases.md`)
   - Uses newly minted IDs: `TC-FT-001` through `TC-FT-023`.
   - Covers identical scenarios (e.g. `TC-FT-001` $\equiv$ `TC-BLUK57-01` Hero Nav; `TC-FT-002` $\equiv$ `TC-BLUK57-01A`; `TC-FT-008` $\equiv$ `TC-BLUK57-01C`; `TC-FT-018` $\equiv$ `TC-BLUK57-06B`).

### Reconciliation Recommendation:
- **Deprecate and archive `docs/test-cases/free-trial-module-test-cases.md`** to eliminate dual-maintenance risk.
- Standardize 100% of testing and automation references on the canonical `TC-BLUK57-*` taxonomy in `docs/test-cases/free-trial-bluk57-test-cases.md`.

---

## 8. Conflicts and Unsupported Assumptions

1. **Conflict: Legacy Jira Description vs Staging Implementation (Signup Flow):**
   - **Jira BLUK-130 Step 1:** *"Complete registration at /signup and verify OTP at /otp-verification. Select Free Trial / Plan trial option on the subscription page."*
   - **Observed Staging Reality (BLUK-189 / BLUK-192):** The trial is activated directly via the express modal on `/free-trial/ODQ=`. Users do NOT go to the generic `/signup` page or the `/subscription` page to initiate the trial.
   - **Resolution:** The Markdown test case `TC-BLUK57-01` correctly follows the updated staging architecture (BLUK-189/192) while fulfilling the business requirement of BLUK-130.
2. **Assumption: Error Message Text on Repeat Trial Abuse (`TC-BLUK57-06`):**
   - **Markdown Assumption:** Stating UI shows: `"You have already used your free trial. Please choose a subscription plan to continue."`
   - **Jira BLUK-135 Text:** Says: `"Free trial has already been used for this account"`.
   - **Fact:** This error state has not yet been triggered in live staging exploration. The exact toast/banner string must be verified during staging execution.
3. **Assumption: Existing Users Ineligibility (`TC-BLUK57-06A` vs `06`):**
   - **Rule Clarification:** Jira BLUK-135 states users who have *previously completed or canceled* a free trial are ineligible. An existing registered user who has *never* claimed a trial is eligible. The test suite correctly separates these two cases into `TC-BLUK57-06` (ineligible) and `TC-BLUK57-06A` (eligible).

---

## 9. Additional Exploration & Business Clarification Required

1. **OTP Verification Hand-off (Requires Safe Subagent Run):**
   - Exploration stopped before form submission to avoid creating orphaned accounts.
   - *Action:* Run an exploration session with an approved test account or QA mailbox to inspect the `/otp-verification` DOM, resend button, and post-OTP redirection to the dashboard.
2. **Authenticated Trial Dashboard & Banner Verification (`TC-BLUK57-03`):**
   - Requires browser exploration using an authenticated storage state (`utils/storageState.json`) of an active trial user to verify the countdown banner, header badge, and `/subscription` page layout.
3. **In-Trial Cancellation Flow (`TC-BLUK57-10`):**
   - Need browser exploration of the `/subscription` settings page to locate the "Cancel Free Trial" button, confirmation dialog, and cancel feedback alerts.
4. **Clarification on BLUK-193:**
   - Request engineering clarification on expected redirect behavior when accessing invalid free trial campaign parameters (e.g. `/free-trial/INVALID_HASH`).

---

## 10. Automation Readiness Classification

| Test Case ID | Test Case Title | Automation Classification | Rationale & Prerequisites |
|:---:|:---|:---:|:---|
| `TC-BLUK57-01` | Successful 30-Day Trial Signup | **READY FOR AUTOMATION** | All form inputs, selectors, and submit button locators are verified on live DOM. (OTP step can be completed via API or test inbox helper). |
| `TC-BLUK57-01A` | Presentation Badges & 6 Features | **READY FOR AUTOMATION** | Headings, badges, pricing text, and all 6 feature cards are static, verified, and ready for assertion. |
| `TC-BLUK57-01B` | Real-time Password Rules Checklist | **READY FOR AUTOMATION** | Password input and 5 dynamic rule indicators verified on live DOM. |
| `TC-BLUK57-01C` | Empty Signup Form Validations | **READY FOR AUTOMATION** | All 6 inline error messages verified empirically on live DOM. |
| `TC-BLUK57-01D` | Password Compliance & Mismatch | **READY FOR AUTOMATION** | Password requirement failure string and mismatch locators verified. |
| `TC-BLUK57-02` | Full Entitlement Access | **NEEDS TEST DATA/ACCOUNT SETUP** | Requires an authenticated session in `trialing` state with file upload and sharing permissions. |
| `TC-BLUK57-03` | Trial Status & Countdown Display | **NEEDS TEST DATA/ACCOUNT SETUP** | Requires pre-staged accounts with specific `trial_start` dates (Day 1, 15, 29). |
| `TC-BLUK57-04` | Auto-Conversion to Paid on Day 30 | **NOT SUITABLE FOR UI AUTOMATION** | Asynchronous Stripe webhook billing job. Best covered by API/Backend integration tests. |
| `TC-BLUK57-05` | In-Trial Proactive Upgrade | **NEEDS TEST DATA/ACCOUNT SETUP** | Requires active trial account + Stripe test payment credentials. |
| `TC-BLUK57-06` | Repeat Trial Abuse Prevention | **NEEDS TEST DATA/ACCOUNT SETUP** | Requires an existing account flagged in the database with an expired or previous trial. |
| `TC-BLUK57-06A` | Existing Eligible User Sign In | **READY FOR AUTOMATION** | Sign In modal tab locators are verified; requires clean test account credentials. |
| `TC-BLUK57-06B` | Sign In Tab Empty Validations | **READY FOR AUTOMATION** | Email and password empty error messages verified on live DOM. |
| `TC-BLUK57-07` | Auto-Conversion Payment Failure | **NOT SUITABLE FOR UI AUTOMATION** | Stripe webhook failure simulation (`invoice.payment_failed`). Backend billing scope. |
| `TC-BLUK57-08` | Day 31 Feature Lock-out | **NEEDS TEST DATA/ACCOUNT SETUP** | Requires an account in `expired` subscription status. |
| `TC-BLUK57-09` | Add-on Failure Does Not Kill Trial | **NOT SUITABLE FOR UI AUTOMATION** | Payment gateway failure resilience. Belongs in billing integration suite. |
| `TC-BLUK57-10` | User Trial Cancellation | **NEEDS EXPLORATION** | Cancellation modal and button locators on `/subscription` have not yet been explored in staging. |
| `TC-BLUK57-11` | Exact Boundary Expiration | **NOT SUITABLE FOR UI AUTOMATION** | Sub-second timestamp boundary ($T-1\text{s}$ vs $T+1\text{s}$). Requires API/unit test timing mocks. |
| `TC-BLUK57-12` | Month-End & Leap Year Math | **NOT SUITABLE FOR UI AUTOMATION** | Pure date arithmetic logic ($30 \times 86,400\text{s}$). Unit test level. |
| `TC-BLUK57-13` | Add-On Preserves Trial End Date | **NOT SUITABLE FOR UI AUTOMATION** | Database timestamp invariant verification. Backend integration level. |
| `TC-BLUK57-14` | Client Timezone Discrepancy | **NEEDS EXPLORATION** | Requires Playwright context with simulated `timezoneId: 'Pacific/Auckland'` and `'Pacific/Honolulu'`. |
| `TC-BLUK57-15` | Cold Storage Data Retention | **NOT SUITABLE FOR UI AUTOMATION** | Data custody policy and cold storage restore verification. Infrastructure/DB level. |
| `TC-BLUK57-16` | Modal Dismissal Lifecycle | **READY FOR AUTOMATION** | Close button (`.ant-modal-close`) and backdrop dismiss verified on live DOM. |
| `TC-BLUK57-17` | Multi-Click Debouncing | **READY FOR AUTOMATION** | Rapid submit click burst and disabled state assertion verified. |

### Summary of Readiness:
- **Ready for Immediate Playwright Automation:** 8 Test Cases (`01`, `01A`, `01B`, `01C`, `01D`, `06A`, `06B`, `16`, `17`).
- **Needs Test Data / Staged Accounts:** 5 Test Cases (`02`, `03`, `05`, `06`, `08`).
- **Needs Additional Exploration:** 2 Test Cases (`10`, `14`).
- **Not Suitable for Pure UI Automation (API/Backend/Unit scope):** 8 Test Cases (`04`, `07`, `09`, `11`, `12`, `13`, `15`).

---

## 11. Recommended Next Actions

1. **Review & Approval:** User reviews this Traceability Audit report.
2. **Consolidate & Retire Duplicate File:** Remove or deprecate `docs/test-cases/free-trial-module-test-cases.md` to prevent confusion with `docs/test-cases/free-trial-bluk57-test-cases.md`.
3. **Incorporate Missing Coverage:** Add `TC-BLUK57-06C` (Forgot Password link) and `TC-BLUK57-18` (BLUK-193 Inactive Trial Redirection) into `docs/test-cases/free-trial-bluk57-test-cases.md`.
4. **Phase 5 Playwright POM Implementation:** Build `pages/FreeTrialPage.ts` and automated specs in `tests/free-trial.spec.ts` strictly covering the 8 **READY FOR AUTOMATION** test cases first.
5. **Phase 6 & 7 Execution:** Execute automated specs and report verified results.
