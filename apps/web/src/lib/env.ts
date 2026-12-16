export const NODE_ENV_VALUES = ['development', 'test', 'production'] as const;
export type WebNodeEnv = (typeof NODE_ENV_VALUES)[number];

export const DEFAULT_WEB_NODE_ENV: WebNodeEnv = 'development';
export const DEFAULT_PUBLIC_API_URL = 'http://127.0.0.1:3001';

export interface WebPublicEnvInput {
  NODE_ENV?: string;
  NEXT_PUBLIC_API_URL?: string;
}

export interface WebPublicConfig {
  nodeEnv: WebNodeEnv;
  apiUrl: string;
}

export function resolveWebNodeEnv(rawNodeEnv?: string): WebNodeEnv {
  const trimmed = rawNodeEnv?.trim();
  if (!trimmed) {
    return DEFAULT_WEB_NODE_ENV;
  }

  if ((NODE_ENV_VALUES as readonly string[]).includes(trimmed)) {
    return trimmed as WebNodeEnv;
  }

  throw new Error('Invalid NODE_ENV: expected "development", "test", or "production".');
}

export function resolvePublicApiUrl(rawApiUrl?: string): string {
  const trimmed = rawApiUrl?.trim();
  if (!trimmed) {
    return DEFAULT_PUBLIC_API_URL;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid NEXT_PUBLIC_API_URL: expected a valid http:// or https:// URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Invalid NEXT_PUBLIC_API_URL: expected http:// or https:// protocol.');
  }

  if (!parsed.hostname) {
    throw new Error('Invalid NEXT_PUBLIC_API_URL: hostname is required.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Invalid NEXT_PUBLIC_API_URL: credentials are not allowed in public URLs.');
  }

  if (parsed.search || parsed.hash) {
    throw new Error(
      'Invalid NEXT_PUBLIC_API_URL: query strings and fragments are not allowed in public API URLs.',
    );
  }

  const normalizedPath = parsed.pathname.replace(/\/+$/, '');
  return `${parsed.origin}${normalizedPath}`;
}

export function resolveWebPublicConfig(env: WebPublicEnvInput): WebPublicConfig {
  return {
    nodeEnv: resolveWebNodeEnv(env.NODE_ENV),
    apiUrl: resolvePublicApiUrl(env.NEXT_PUBLIC_API_URL),
  };
}

export function getWebPublicEnv(): WebPublicConfig {
  return resolveWebPublicConfig({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  });
}
