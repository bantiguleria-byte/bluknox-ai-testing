import fs from 'fs';
import path from 'path';

/**
 * Loads environment variables from a local `.env` file if present.
 * Uses native Node.js filesystem calls to avoid hard dependency on `dotenv`.
 * If `dotenv` is installed, it also invokes `dotenv.config()`.
 */
export function loadEnv(): void {
  // Try loading dotenv package if installed
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const dotenv = require('dotenv');
    if (dotenv && typeof dotenv.config === 'function') {
      dotenv.config({ path: path.resolve(process.cwd(), '.env') });
      return;
    }
  } catch {
    // dotenv package not installed; proceed with native parser fallback
  }

  // Native fallback parser
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      const lines = content.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
          continue;
        }
        const equalsIndex = trimmed.indexOf('=');
        if (equalsIndex !== -1) {
          const key = trimmed.substring(0, equalsIndex).trim();
          let value = trimmed.substring(equalsIndex + 1).trim();
          if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
          ) {
            value = value.slice(1, -1);
          }
          if (process.env[key] === undefined) {
            process.env[key] = value;
          }
        }
      }
    } catch (err) {
      console.warn(`[WARN] Failed to read .env file at ${envPath}:`, err);
    }
  }
}

/**
 * Retrieves a required environment variable. Throws a clear error if missing or empty.
 * Never silently substitutes empty strings.
 */
export function getRequiredEnv(key: string): string {
  loadEnv();
  const val = process.env[key];
  if (!val || val.trim() === '') {
    throw new Error(
      `[Config Error] Missing required environment variable: '${key}'. Please supply it in your .env file or environment.`
    );
  }
  return val.trim();
}

/**
 * Retrieves an optional environment variable with a default fallback.
 */
export function getOptionalEnv(key: string, defaultValue: string = ''): string {
  loadEnv();
  const val = process.env[key];
  return val && val.trim() !== '' ? val.trim() : defaultValue;
}
