# Rule: Jira Epic BLUK-57 Automation Standards

## Epic Overview
- **Issue:** [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57)
- **Title:** BluKnox Gold: New Free Trial Flow & Complimentary Add-ons Setup
- **Scope:** 15 Manual Test Cases (`TC-BLUK57-01` through `TC-BLUK57-15`)

## Test Case Mapping
| Jira Key | TC ID | Focus Area | Execution Strategy |
| :--- | :--- | :--- | :--- |
| BLUK-130 | TC-BLUK57-01 | 30-Day Trial Activation on Signup | E2E Playwright UI |
| BLUK-131 | TC-BLUK57-02 | Full Entitlement Access (Upload/Download/Share) | E2E Playwright UI |
| BLUK-132 | TC-BLUK57-03 | Trial Countdown & Banner Visibility | E2E Playwright UI |
| BLUK-133 | TC-BLUK57-04 | Auto-Conversion to Paid on Day 30 | Backend/Clock Mock |
| BLUK-134 | TC-BLUK57-05 | In-Trial Self-Service Upgrade | E2E Playwright UI |
| BLUK-135 | TC-BLUK57-06 | Repeat Trial Abuse Prevention | E2E Playwright UI |
| BLUK-136 | TC-BLUK57-07 | Day 30 Card Declined Handling | Webhook / API Mock |
| BLUK-137 | TC-BLUK57-08 | Post-Expiration Lock-out | Session State Mock |
| BLUK-138 | TC-BLUK57-09 | Add-on Failure Resilience | E2E Playwright UI |
| BLUK-139 | TC-BLUK57-10 | Self-Service Trial Cancellation | E2E Playwright UI |
| BLUK-140 | TC-BLUK57-11 | Exact Expiration Boundary (23:59:59) | Backend Test |
| BLUK-141 | TC-BLUK57-12 | Month-End & Leap Year Calculation | Unit/Integration Test |
| BLUK-142 | TC-BLUK57-13 | Preserving Trial Duration on Add-on | E2E Playwright UI |
| BLUK-143 | TC-BLUK57-14 | Client Timezone vs Server UTC | Browser Context Timezone |
| BLUK-144 | TC-BLUK57-15 | Data Retention & File Custody Post-Expiry | E2E/API |

## Architectural Constraints
- POM classes in `pages/` (reuse `SubscriptionPage.ts`, `LoginPage.ts`, `ProfilePage.ts`, `UploadPage.ts`).
- Spec files in `tests/` (`free-trial-bluk57.spec.ts`).
- Respect Ant Design components: interact with dropdowns, modal confirmations, and notifications via accessible selectors (`getByRole`, `getByText`).
