# BluKnox AI Testing

Automated end-to-end testing suite for BluKnox (`staging.bluknox.com`) built with **Playwright**, **TypeScript**, and the **Page Object Model (POM)**.

---

## Project Structure

```
bluknox-ai-testing/
│
├── .github/workflows/    # CI/CD workflows (GitHub Actions)
├── .agents/              # AI agent workflows, agent definitions, and skills
│   ├── agents/           # Specialized agent role definitions (planner, executor, analyzer, etc.)
│   ├── skills/           # Domain test skills (API testing, UI automation, debugging)
│   └── workflows/        # Workflows executable via slash commands (/full-test-cycle, /explore-app, /fix-tests)
│
├── src/                  # Core test framework source code
│   ├── pages/            # Page Objects (LoginPage, ProfilePage, etc.) + BasePage
│   ├── data/             # Centralized test data (users, payment cards, constants)
│   ├── utils/            # Shared utilities, AgentGuard, ExecutionManager, storageState
│   └── integrations/     # External tool clients (Azure DevOps WebApi, Jira REST client)
│
├── tests/                # Automated Playwright test specifications
│   ├── auth.setup.ts     # Global authentication state setup
│   ├── fixtures/         # Static binary test files (e.g. sample.pdf for uploads)
│   └── *.spec.ts         # Functional and regression test suites
│
├── config/               # Multi-environment configuration
│   ├── .env.stage        # Staging environment config (default)
│   ├── .env.prod         # Production environment config
│   └── environment.ts    # Typed environment loader (reads ENV=stage|prod)
│
├── scripts/              # Maintenance and debug scripts (e.g. testAzure.ts)
├── scratch/              # Local experiments and inspection scripts (gitignored)
├── docs/                 # Manual test cases and functional documentation
└── review-report/        # Architectural review and scorecard reports
```

---

## Prerequisites

- **Node.js**: v18 or higher
- **npm**: v9 or higher

---

## Getting Started

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   npx playwright install --with-deps chromium
   ```

2. **Environment Configuration:**
   The project includes environment files in `config/`:
   - `config/.env.stage` (Staging environment — default)
   - `config/.env.prod` (Production environment)

   To switch environments, set the `ENV` variable (e.g., `ENV=prod npm test` or `ENV=stage npm test`).
   Test credentials (`TEST_EMAIL`, `TEST_PASSWORD`) and timeouts are automatically loaded from the selected environment file via `config/environment.ts`.

---

## Running Tests

- **Run all automated tests:**
  ```bash
  npm test
  ```

- **Generate authentication session state:**
  ```bash
  npm run test:setup
  ```

- **Run in parallel (4 workers):**
  ```bash
  npm run test:parallel
  ```

- **Run serially (1 worker):**
  ```bash
  npm run test:serial
  ```

- **Run a specific test suite:**
  ```bash
  npx playwright test tests/login.spec.ts
  ```

- **View the HTML test report:**
  ```bash
  npm run test:report
  ```

---

## Reporting & Output

The test runner is configured with multi-reporting in `playwright.config.ts`:
- **`list`**: Live, real-time streaming output in your terminal.
- **`html`**: Full interactive report in `playwright-report/` with screenshots and trace viewer.
- **`json`**: Structured report saved to `test-results/test-results.json` for CI/CD integrations.

---

## Coding Guidelines

- **New Page Objects:** Place in `src/pages/` and extend `BasePage`.
- **New Tests:** Place in `tests/` with the `.spec.ts` extension.
- **Test Data:** Store shared constants, personas, and test cards in `src/data/`.
- **Integrations:** External issue trackers and management tools live in `src/integrations/`.
- **Environment Settings:** Configure in `config/`.
