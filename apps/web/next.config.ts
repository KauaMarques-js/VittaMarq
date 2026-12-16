import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import type { NextConfig } from 'next';
import { resolveWebPublicConfig } from './src/lib/env.ts';

function loadLocalRootEnv(): void {
  const rawNodeEnv = process.env.NODE_ENV?.trim();
  if (rawNodeEnv && rawNodeEnv !== 'development') {
    return;
  }

  const rootEnvPath = fileURLToPath(new URL('../../.env', import.meta.url));
  if (!existsSync(rootEnvPath)) {
    return;
  }

  const parsed = parseEnv(readFileSync(rootEnvPath, 'utf8'));
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined && value !== undefined) {
      process.env[key] = value;
    }
  }
}

loadLocalRootEnv();

const publicConfig = resolveWebPublicConfig({
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: publicConfig.apiUrl,
  },
};

export default nextConfig;
