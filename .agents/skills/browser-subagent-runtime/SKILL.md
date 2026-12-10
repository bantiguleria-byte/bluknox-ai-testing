---
name: browser-subagent-runtime
description: >-
  Troubleshoot, repair, and maintain the Antigravity IDE's internal Browser Subagent runtime and driver cache when encounters 404 download errors from playwright.azureedge.net.
---

# Antigravity Browser Subagent Runtime & Repair Runbook

## Overview
The Antigravity IDE internal browser subagent runner (`language_server_windows_x64.exe`) uses `playwright-go` v1.57.0. It requires a local driver cache at:
`%LOCALAPPDATA%\ms-playwright-go\1.57.0\` (`C:\Users\<user>\AppData\Local\ms-playwright-go\1.57.0\`).

If this directory is empty or missing, `playwright-go` attempts to download from legacy Azure CDN URLs (`playwright.azureedge.net/builds/driver/playwright-1.57.0-win32_x64.zip`), which return HTTP 404 (BlobNotFound).

## Diagnostic Steps
1. Test if driver cache is populated:
   ```powershell
   Test-Path "$env:LOCALAPPDATA\ms-playwright-go\1.57.0\package\cli.js"
   Test-Path "$env:LOCALAPPDATA\ms-playwright-go\1.57.0\node.exe"
   ```
2. Test driver version command:
   ```powershell
   cd "$env:LOCALAPPDATA\ms-playwright-go\1.57.0"
   .\node.exe .\package\cli.js --version
   ```
   **Expected output:** `Version 1.57.0`

## Automated Repair Procedure
If the cache is missing or corrupt:
1. Fetch and unpack `playwright-core@1.57.0` into the cache:
   ```powershell
   $cache = "$env:LOCALAPPDATA\ms-playwright-go\1.57.0"
   New-Item -ItemType Directory -Force -Path $cache
   cd $cache
   curl.exe -s -o pw.tgz "https://registry.npmjs.org/playwright-core/-/playwright-core-1.57.0.tgz"
   tar.exe -xzf pw.tgz
   Remove-Item pw.tgz
   ```
2. Copy system Node binary:
   ```powershell
   Copy-Item "C:\Program Files\nodejs\node.exe" -Destination "$cache\node.exe"
   ```
3. Verify driver:
   ```powershell
   .\node.exe .\package\cli.js --version
   ```

## Rules for Agents
- Never touch `package.json` or `package-lock.json` in the workspace.
- The project test suite uses its own Playwright installation in `node_modules`; this repair affects only the IDE's internal browser subagent tool.
