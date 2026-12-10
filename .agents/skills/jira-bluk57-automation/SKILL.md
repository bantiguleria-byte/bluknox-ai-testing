---
name: jira-bluk57-automation
description: >-
  Guide and reference for implementing and running Playwright test automation for Jira Epic BLUK-57 (BluKnox Gold Free Trial and Add-ons).
---

# BluKnox Gold Free Trial Automation (BLUK-57)

## Epic Context
- **Jira Epic:** [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57)
- **Scope:** 15 test cases (`BLUK-130` through `BLUK-144`), mapping to `TC-BLUK57-01` through `TC-BLUK57-15`.
- **Specification Document:** `docs/test-cases/free-trial-bluk57-test-cases.md`

## Architecture & Code Structure
- **Framework:** Playwright TypeScript using Page Object Model (POM).
- **Page Objects (`pages/`):**
  - `SubscriptionPage.ts`: Plan cards, trial selection button, add-on checkboxes, Order Summary drawer.
  - `ProfilePage.ts`: User dashboard, trial status badges (`trialing`), expiration countdown banner, cancellation options.
  - `UploadPage.ts`: File upload and download entitlement validation during trial.
- **Test Specs (`tests/`):**
  - `tests/free-trial-bluk57.spec.ts`

## Automation Strategy
1. **Frontend UI Automatable (Phase 1):**
   - `TC-BLUK57-01` (BLUK-130): 30-Day Free Trial Activation on signup/selection.
   - `TC-BLUK57-02` (BLUK-131): Full entitlement access (upload/download/share).
   - `TC-BLUK57-03` (BLUK-132): Countdown banner and UI badge visibility.
   - `TC-BLUK57-05` (BLUK-134): In-trial self-service upgrade to paid plan.
   - `TC-BLUK57-06` (BLUK-135): Abuse prevention on existing account.
   - `TC-BLUK57-09` (BLUK-138): Add-on failure does not terminate trial.
   - `TC-BLUK57-10` (BLUK-139): User-initiated trial cancellation.
   - `TC-BLUK57-13` (BLUK-142): Preserving trial duration when add-on is purchased.

2. **Backend / API Mocking Required (Phase 2):**
   - `TC-BLUK57-04`, `TC-BLUK57-07`, `TC-BLUK57-08`, `TC-BLUK57-11`, `TC-BLUK57-12`, `TC-BLUK57-14`, `TC-BLUK57-15`.
   - Requires clock manipulation (Day 30 expiration) or Stripe webhook events (`invoice.payment_failed`).

## Running Tests
```powershell
npx playwright test tests/free-trial-bluk57.spec.ts --project=chromium --headed
```
