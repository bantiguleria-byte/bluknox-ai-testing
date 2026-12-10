# Full Test Cycle & Autonomous AI QA Workflow

This document defines the complete end-to-end module testing lifecycle in the BluKnox QA Automation Framework, integrating live autonomous exploration, Jira requirement synchronization, manual test case design, Playwright TypeScript automation, and automated execution with self-healing.

---

## Part 1: Autonomous Exploration, Design & Automation Phases

```
+---------------------------------------------------------------------------------------------------+
|  [PHASE 1: Autonomous Browser Exploration] (Live Playwright MCP Session)                           |
|  - Navigate module routes, interact with tabs, forms, buttons, dialogs, validation triggers       |
|  - Maintain Coverage Checklist (all workflows, inputs, CTAs, error messages)                     |
|  - Classify locators: VERIFIED (tested live) vs. CANDIDATE (DOM attribute proposals)             |
|  - Save exploration artifact: docs/<module>-module-exploration.md + screenshots in scratch/      |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|  >>> CHECKPOINT 1: Exploration Review (STOP & WAIT FOR USER APPROVAL) <<<                        |
+---------------------------------------------------------------------------------------------------+
                                                  | (Approved)
                                                  v
+---------------------------------------------------------------------------------------------------+
|  [PHASE 3: Manual Test Case Generation & Deduplication]                                           |
|  - Retrieve user story, acceptance criteria, and subtasks via Jira MCP                            |
|  - Inspect docs/test-cases/* to deduplicate against existing test suites                          |
|  - Generate structured test cases (Positive, Negative, Boundary, Validation, Security)            |
|  - Map each test case to corresponding Jira AC and observed staging behavior                      |
|  - Save artifact: docs/test-cases/<module>-test-cases.md                                          |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|  >>> CHECKPOINT 2: Manual Test Case Approval (STOP & WAIT FOR USER APPROVAL) <<<                 |
+---------------------------------------------------------------------------------------------------+
                                                  | (Approved)
                                                  v
+---------------------------------------------------------------------------------------------------+
|  [PHASE 5: Playwright TypeScript POM Automation Generation]                                       |
|  - Pre-flight session check: Verify utils/storageState.json validity before authenticated runs    |
|  - Create/update Page Object: pages/<Module>Page.ts (Strict TypeScript, extends BasePage)          |
|  - Only use VERIFIED locators (tested live); never unverified candidate or synthetic locators     |
|  - Create/update Spec: tests/<module>.spec.ts (1-to-1 mapping to manual test IDs: TC-<MOD>-XXX)  |
|  - Parameterize all credentials via utils/env.ts; zero hardcoded secrets                          |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|  >>> CHECKPOINT 3: Automation Code Review (STOP & WAIT FOR USER APPROVAL) <<<                    |
+---------------------------------------------------------------------------------------------------+
                                                  | (Approved)
                                                  v
+---------------------------------------------------------------------------------------------------+
|  [PHASE 7: Execution, Analysis & Reporting] (See Part 2 Below)                                    |
+---------------------------------------------------------------------------------------------------+
```

---

## Part 2: Automated Execution, Healing & Reporting Loop

Step 1: Planner Agent
- Read approved test cases from `/docs/test-cases/` and verified POM locators.
- Generate execution plan.

Step 2: Executor Agent
- Verify `storageState.json` session validity; refresh via approved test account if expired.
- Run Playwright tests:
  ```powershell
  npx playwright test tests/<module>.spec.ts --reporter=json,list,html
  ```
- WAIT until execution completes (NO polling).

Step 3: Evaluate Result

IF tests PASSED:
  - Generate execution report.
  - END WORKFLOW.

IF tests FAILED:
  - Call Analyzer Agent.

Step 4: Analyzer Agent
- Read failure logs, traces, and screenshots.
- Distinguish defect category:
  - **Application Defect:** Staging application behavior violates approved acceptance criteria.
  - **Automation Defect:** Flakiness, environmental lag, locator drift, or timing failure.
- Return structured analysis:
  - failure_type: "application_defect" | "automation_defect"
  - confidence: percentage
  - suggested_fix: locator / wait / assertion adjustment

Step 5: Decision

IF failure_type == "application_defect":
  - STOP, document defect with reproduction steps, and report to QA lead / Jira.

ELSE IF failure_type == "automation_defect" AND confidence > 80%:
  - Call Healer Agent.

ELSE:
  - STOP and report failure.

Step 6: Healer Agent
- Apply targeted fix (locator / wait / assertion).
- DO NOT rewrite full test or change requirements.
- Only patch failing part in TypeScript Page Object or Spec.

Step 7: Re-run Test
- Execute:
  ```powershell
  npx playwright test tests/<module>.spec.ts
  ```

Step 8: Retry Guard

IF retry_count > 2:
  - STOP (avoid infinite loop).

ELSE:
  - Go to Step 3.
