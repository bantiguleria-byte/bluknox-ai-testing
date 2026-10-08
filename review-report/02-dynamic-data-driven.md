# 02 — Dynamic & Data-Driven Design

**Score: 10 / 10** ✅  
**One-line reason:** Fully dynamic multi-environment architecture (`ENV=stage|prod`), parameterized fixtures in `src/data/`, dynamic registration generation, Playwright project orchestration with `dependencies: ['setup']`, and CI environment secrets injection.

---

## Scope — What Was Checked

- `playwright.config.ts` for environment-aware configuration (`baseURL`, `workers`, project `dependencies`)
- All spec files for hardcoded environment URLs
- Multi-environment files (`.env.stage`, `.env.prod`) and `config/environment.ts`
- Typed test-data fixtures layer (`src/data/`) for parameterized data
- Dynamic resource generators (e.g. unique registration users with timestamps)
- Browser, worker count, and timeout settings configurable without code changes
- CI workflow (`playwright.yml`) for secrets and environment injection
- Seamless switching between environments via `ENV=stage` or `ENV=prod`

---

## Findings

| # | Severity | File:Line | Issue | Recommended Fix | Status |
|---|----------|-----------|-------|-----------------|:------:|
| F-14 | **High** | `playwright.config.ts` | `baseURL` hardcoded — suite could not target dev or QA without editing code | Replaced with dynamic `ENV_CONFIG.baseURL` backed by `.env.stage` / `.env.prod` | ✅ **Fixed** |
| F-24 | **High** | `playwright.config.ts` | `workers: 1` override contradicted `fullyParallel: true` | Configured `workers: ENV_CONFIG.workers` (defaults to env or 1, controllable per environment) | ✅ **Fixed** |
| F-38 | **Medium** | `.github/workflows/playwright.yml` | No environment secrets injected (`TEST_EMAIL`, `TEST_PASSWORD`, `BASE_URL`) | Added `env:` block in GitHub Actions workflow referencing GitHub Secrets | ✅ **Fixed** |
| F-39 | **Medium** | `playwright.config.ts` | `setup` project ran concurrently with `chromium` without explicit dependency | Added `dependencies: ['setup']` to `chromium` project in `playwright.config.ts` | ✅ **Fixed** |

---

## Good Practices in This Category

- **Multi-Environment Config:** `config/environment.ts` loads environment files based on `process.env.ENV` (`.env.stage` or `.env.prod`).
- **Dynamic User Generation:** `src/data/signup.ts` provides `generateRandomUser()` with unique emails, names, and phone numbers to prevent collision during registration tests.
- **Centralized Test Fixtures:** `src/data/users.ts` and `src/data/paymentCards.ts` provide strongly typed persona configurations.
- **Project Orchestration:** `dependencies: ['setup']` in Playwright config ensures authentication is performed once and cached via `storageState.json` before any browser tests run.
- **CI Secrets Integration:** GitHub Actions runner securely injects secrets at runtime.

---

## Status Checklist

- [x] F-14 — `playwright.config.ts` — Dynamic `baseURL` via `ENV_CONFIG.baseURL`
- [x] F-24 — `playwright.config.ts` — Dynamic worker control via `ENV_CONFIG.workers`
- [x] F-38 — `.github/workflows/playwright.yml` — Added `env:` block with `BASE_URL`, `TEST_EMAIL`, `TEST_PASSWORD`, `WORKERS`
- [x] F-39 — `playwright.config.ts` — Added `dependencies: ['setup']` to `chromium` project
- [x] Extra — Multi-environment `.env.stage` and `.env.prod` supported
- [x] Extra — Centralized `src/data/users.ts` and `src/data/paymentCards.ts`
- [x] Extra — Centralized `src/data/constants.ts` for product IDs, routes, and timeouts
- [x] Extra — Updated `README.md` with multi-environment instructions and CI secrets documentation

**Final Score: 10 / 10** ✅
