# Rule: Antigravity IDE Browser Subagent Runtime Configuration

## Context
The Antigravity IDE provides an internal `browser_subagent` tool for agentic exploration, UI inspection, and recording.

## Failure Signature
```text
failed to create browser context: failed to run playwright manager: failed to install playwright: could not install driver: 
got non 200 status code: 404 (404 Not Found) from https://playwright.azureedge.net/builds/driver/playwright-1.57.0-win32_x64.zip
```

## Root Cause
- The IDE's language server binary (`resources/app/extensions/antigravity/bin/language_server_windows_x64.exe`) uses `playwright-go` v1.57.0.
- When `%LOCALAPPDATA%\ms-playwright-go\1.57.0` is empty, it attempts to download legacy driver zips from Microsoft Azure Edge CDNs that have been permanently shut down.

## Cache Layout Requirements
The internal driver check (`isUpToDateDriver`) passes and bypasses CDN downloads when `%LOCALAPPDATA%\ms-playwright-go\1.57.0\` contains:
1. `package\` directory containing `cli.js`, `lib/`, `package.json` (from official `playwright-core@1.57.0.tgz`).
2. `node.exe` (copied from system Node.js `C:\Program Files\nodejs\node.exe`).

## Verification Command
```powershell
cd "$env:LOCALAPPDATA\ms-playwright-go\1.57.0"
.\node.exe .\package\cli.js --version
# Expected Output: Version 1.57.0
```

## Constraints
1. Never modify `package.json`, `package-lock.json`, or node_modules in the workspace to fix this IDE subagent runtime issue.
2. The workspace uses Playwright 1.59+ for project tests; the IDE subagent uses its isolated `ms-playwright-go\1.57.0` cache. Do not confuse the two.
