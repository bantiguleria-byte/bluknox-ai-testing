import dotenv from 'dotenv';
import path from 'path';

// Determine active environment (default: 'stage')
const env = process.env.ENV || 'stage';
const envPath = path.resolve(__dirname, `.env.${env}`);

// Load the target environment file
dotenv.config({ path: envPath });

export const ENV_CONFIG = {
  env,
  baseURL: process.env.BASE_URL || '',
  testEmail: process.env.TEST_EMAIL || '',
  testPassword: process.env.TEST_PASSWORD || '',
  workers: parseInt(process.env.WORKERS || '1', 10),
  defaultTimeout: parseInt(process.env.DEFAULT_TIMEOUT || '90000', 10),
  navigationTimeout: parseInt(process.env.NAVIGATION_TIMEOUT || '60000', 10),
  actionTimeout: parseInt(process.env.ACTION_TIMEOUT || '40000', 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
};
