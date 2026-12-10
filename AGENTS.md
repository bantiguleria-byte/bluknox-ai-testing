# Workspace Agent Memory & Operational Rules

This file serves as persistent memory and operational guidelines for AI agents working in this repository.

---

## 1. Antigravity IDE Browser Subagent Runtime

### Architecture & Known Failure Mode
- The Antigravity IDE's internal browser subagent runner (`language_server_windows_x64.exe`) uses `playwright-go` pinned to version `1.57.0`.
- In fresh environments or cache resets, `playwright-go` attempts to download driver binaries from `https://playwright.azureedge.net/builds/driver/playwright-1.57.0-win32_x64.zip`.
- **Known Issue:** Microsoft has permanently decommissioned the legacy `/builds/driver/` Azure CDN endpoints, causing HTTP 404 errors during browser initialization.

### Permanent Resolution & Self-Healing Runbook
- **Cache Location:** `%LOCALAPPDATA%\ms-playwright-go\1.57.0\` (`C:\Users\<user>\AppData\Local\ms-playwright-go\1.57.0\`)
- The internal runner skips remote CDN downloads if:
  1. `ms-playwright-go\1.57.0\package\cli.js` exists (extracted from official `playwright-core@1.57.0.tgz` on registry.npmjs.org).
  2. `ms-playwright-go\1.57.0\node.exe` exists (copied from system Node.js `C:\Program Files\nodejs\node.exe`).
- Validated output for `.\node.exe .\package\cli.js --version` is `Version 1.57.0`.
- Browser engine utilized: System Chromium in `%LOCALAPPDATA%\ms-playwright\chromium-1217\`.
- **Rule for Agents:** Do NOT modify the project's `package.json`, `package-lock.json`, or local dependencies when diagnosing the IDE's internal browser subagent. Refer to `.agents/rules/browser-subagent-runtime.md`.

---

## 2. Jira Integration & Test Automation Standards

### Jira MCP Connection
- Configured via Jira MCP server plugin in `.agents/plugins/jira/mcp_config.json`.
- Base URL: `https://idsil-team-vqrt6a3r.atlassian.net`
- Target Project: `BLUK`

### Epic BLUK-57: BluKnox Gold Free Trial & Add-ons
- **Epic Link:** `https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57`
- Contains 15 dedicated manual test cases: `TC-BLUK57-01` through `TC-BLUK57-15` (`BLUK-130` to `BLUK-144`).
- Full specification documented in `docs/test-cases/free-trial-bluk57-test-cases.md`.

### Automation Framework Guidelines
- **Framework:** Playwright with TypeScript.
- **Pattern:** Strict Page Object Model (POM) in `pages/` and specs in `tests/`.
- **Locators:** Prioritize accessible locators (`page.getByRole`, `page.getByPlaceholder`, `page.getByText`).
- **Wait Strategy:** Use event/state-based waits (`waitFor({ state: 'visible' })`, `waitForURL()`); avoid arbitrary timeouts.

---

## 3. Autonomous AI QA Testing Workflow & Operational Standards

When executing module-wise testing, all agents must adhere strictly to the 7-phase workflow and its 3 Human-in-the-Loop checkpoints:

### A. The 7 Phases & 3 Approval Checkpoints
1. **Phase 1: Autonomous Browser Exploration**
   - Conduct real browser exploration via `browser-subagent` and the connected Playwright MCP server.
   - Maintain an **Exploration Coverage Checklist** (entry routes, tabs, forms, CTAs, validation states, dialogs).
   - Classify locators into **VERIFIED** vs. **CANDIDATE**.
   - Save findings to `docs/<module>-module-exploration.md` with screenshots in `scratch/`.
2. **Phase 2: Exploration Review — CHECKPOINT 1**
   - **STOP AND WAIT FOR USER APPROVAL.** Present the exploration summary, coverage checklist, and verified vs candidate locators. Do not generate manual test cases until approved.
3. **Phase 3: Manual Test Case Generation & Deduplication**
   - Retrieve story and acceptance criteria via Jira MCP (`jira_issues`).
   - Inspect all existing files under `docs/test-cases/` to strictly prevent duplicate test cases.
   - Generate manual test cases mapped 1-to-1 to acceptance criteria and observed staging behavior.
   - Save to `docs/test-cases/<module>-test-cases.md`.
4. **Phase 4: Manual Test Case Approval — CHECKPOINT 2**
   - **STOP AND WAIT FOR USER APPROVAL.** Present the test matrix and Jira AC traceability. If adjustments are requested, update and re-present until approved.
5. **Phase 5: Playwright TypeScript POM Automation Generation**
   - **Strict TypeScript:** Generate strictly TypeScript (`.ts`) Page Objects (`pages/<Module>Page.ts`) extending `BasePage` (`framework/core/BasePage.ts`) and specs (`tests/<module>.spec.ts`). Never generate JavaScript files.
   - **Pre-flight Session Validation:** Check `utils/storageState.json` validity against the live page before running authenticated tests; refresh via approved test account if expired.
   - **Verified Locators Only:** Only use locators that are empirically verified to resolve to the live element and pass appropriate interaction checks.
   - **Traceability:** Map every test block 1-to-1 to manual test IDs (`TC-<MODULE>-*`).
   - **Security:** Load all secrets and URLs via `utils/env.ts`. Never hardcode credentials.
6. **Phase 6: Automation Review — CHECKPOINT 3**
   - **STOP AND WAIT FOR USER APPROVAL.** Present the generated Page Objects, specs, and traceability mapping before any test execution.
7. **Phase 7: Execution & Defect Categorization**
   - Run tests: `npx playwright test tests/<module>.spec.ts --reporter=list,html`.
   - Distinguish **Application Defects** (product bugs deviating from acceptance criteria) from **Automation Defects** (flakiness, environmental lag, locator drift).

### B. Strict Operational Safeguards
1. **Locator Verification Standard:** A locator is marked VERIFIED only after it resolves to the intended live element and passes appropriate checks on the running application. Accessibility snapshots alone are not sufficient.
2. **Authentication & Session Safety:** Authentication and storageState refresh must use the approved test-account workflow (`tests/auth.setup.ts`). Never bypass OTP/MFA or expose credentials in logs or chat.
3. **Zero Fabrication:** Never fabricate DOM information, locator results, screenshots, or exploration findings. If a route or action is blocked, report the blocker explicitly.
4. **Autonomous Safe Execution:** Proceed autonomously with safe, read-only navigation, DOM inspections, field evaluations, and screenshots without pausing for trivial permissions. Pause only at designated checkpoints or when destructive/sensitive operations are encountered.
