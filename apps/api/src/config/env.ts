import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

export const NODE_ENV_VALUES = ['development', 'test', 'production'] as const;
export type NodeEnv = (typeof NODE_ENV_VALUES)[number];

export const DEFAULT_NODE_ENV: NodeEnv = 'development';
export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_PORT = 3001;
export const DEFAULT_CORS_ORIGIN = 'http://localhost:3000';
export const DEFAULT_POSTGRES_PORT = 5432;
export const DEFAULT_REDIS_PORT = 6379;

export interface DatabaseUrlConfig {
  url: string;
  safeTarget: string;
}

export interface RedisUrlConfig {
  url: string;
  safeTarget: string;
  tlsEnabled: boolean;
}

export interface ApiConfig {
  nodeEnv: NodeEnv;
  host: string;
  port: number;
  database: DatabaseUrlConfig | null;
  redis: RedisUrlConfig | null;
  corsOrigins: string[];
}

function isStrictNonNegativeInteger(value: string): boolean {
  return /^\d+$/.test(value);
}

export function loadLocalEnv(
  envFilePath: string = path.resolve(__dirname, '../../../..', '.env'),
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const rawNodeEnv = env.NODE_ENV?.trim();
  if (rawNodeEnv && rawNodeEnv !== 'development') {
    return false;
  }

  if (!existsSync(envFilePath)) {
    return false;
  }

  const parsed = parseEnv(readFileSync(envFilePath, 'utf8'));
  for (const [key, value] of Object.entries(parsed)) {
    if (env[key] === undefined && value !== undefined) {
      env[key] = value;
    }
  }
  return true;
}

export function resolveNodeEnv(rawNodeEnv?: string): NodeEnv {
  const trimmed = rawNodeEnv?.trim();
  if (!trimmed) {
    return DEFAULT_NODE_ENV;
  }

  if ((NODE_ENV_VALUES as readonly string[]).includes(trimmed)) {
    return trimmed as NodeEnv;
  }

  throw new Error('Invalid NODE_ENV: expected "development", "test", or "production".');
}

export function resolveHost(rawHost?: string): string {
  const trimmed = rawHost?.trim();
  if (!trimmed) {
    return DEFAULT_HOST;
  }

  if (/[\s\r\n\t]/.test(trimmed)) {
    throw new Error(
      'Invalid HOST value: must be a valid hostname or IP address without whitespace.',
    );
  }

  return trimmed;
}

export function resolvePort(rawPort?: string): number {
  const trimmed = rawPort?.trim();
  if (!trimmed) {
    return DEFAULT_PORT;
  }

  if (!isStrictNonNegativeInteger(trimmed)) {
    throw new Error('Invalid PORT value: expected an integer between 1 and 65535.');
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error('Invalid PORT value: expected an integer between 1 and 65535.');
  }

  return parsed;
}

export function parseDatabaseUrl(
  rawDatabaseUrl?: string,
  options: { required?: boolean } = {},
): DatabaseUrlConfig | null {
  const trimmed = rawDatabaseUrl?.trim();
  if (!trimmed) {
    if (options.required) {
      throw new Error('Missing required DATABASE_URL in production environment.');
    }
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid DATABASE_URL format: expected postgres:// or postgresql:// URL.');
  }

  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('Invalid DATABASE_URL protocol: expected postgres:// or postgresql://.');
  }

  if (!parsed.hostname) {
    throw new Error('Invalid DATABASE_URL: hostname is required.');
  }

  const port = parsed.port ? Number(parsed.port) : DEFAULT_POSTGRES_PORT;
  if (
    (parsed.port && !isStrictNonNegativeInteger(parsed.port)) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error('Invalid DATABASE_URL: port must be an integer between 1 and 65535.');
  }

  const databaseName = parsed.pathname.replace(/^\/+/, '');
  if (!databaseName || databaseName.includes('/')) {
    throw new Error('Invalid DATABASE_URL: database name is required.');
  }

  return {
    url: trimmed,
    safeTarget: `${parsed.protocol}//${parsed.hostname}:${port}/${databaseName}`,
  };
}

export function parseRedisUrl(rawRedisUrl?: string): RedisUrlConfig | null {
  const trimmed = rawRedisUrl?.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid REDIS_URL format: expected redis:// or rediss:// URL.');
  }

  if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') {
    throw new Error('Invalid REDIS_URL protocol: expected redis:// or rediss://.');
  }

  if (!parsed.hostname) {
    throw new Error('Invalid REDIS_URL: hostname is required.');
  }

  const port = parsed.port ? Number(parsed.port) : DEFAULT_REDIS_PORT;
  if (
    (parsed.port && !isStrictNonNegativeInteger(parsed.port)) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error('Invalid REDIS_URL: port must be an integer between 1 and 65535.');
  }

  let dbSuffix = '';
  const rawDb = parsed.pathname.replace(/^\/+/, '');
  if (rawDb.length > 0) {
    if (!isStrictNonNegativeInteger(rawDb)) {
      throw new Error('Invalid REDIS_URL: database index must be a non-negative integer.');
    }
    dbSuffix = `/${Number(rawDb)}`;
  }

  return {
    url: trimmed,
    safeTarget: `${parsed.protocol}//${parsed.hostname}:${port}${dbSuffix}`,
    tlsEnabled: parsed.protocol === 'rediss:',
  };
}

export function resolveCorsOrigins(
  rawCorsOrigin?: string,
  options: { required?: boolean } = {},
): string[] {
  const trimmed = rawCorsOrigin?.trim();
  if (!trimmed) {
    if (options.required) {
      throw new Error('Missing required CORS_ORIGIN in production environment.');
    }
    return [DEFAULT_CORS_ORIGIN];
  }

  const entries = trimmed.split(',').map((item) => item.trim());
  const origins: string[] = [];

  for (const entry of entries) {
    if (!entry) {
      throw new Error('Invalid CORS_ORIGIN: empty origin entry is not allowed.');
    }

    if (entry === '*' || entry.includes('*')) {
      throw new Error(
        'Invalid CORS_ORIGIN: wildcard "*" is not allowed; specify exact http:// or https:// origins.',
      );
    }

    let parsed: URL;
    try {
      parsed = new URL(entry);
    } catch {
      throw new Error('Invalid CORS_ORIGIN: expected valid http:// or https:// origin.');
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Invalid CORS_ORIGIN: expected http:// or https:// protocol.');
    }

    if (parsed.username || parsed.password) {
      throw new Error('Invalid CORS_ORIGIN: credentials are not allowed in origins.');
    }

    if ((parsed.pathname !== '/' && parsed.pathname !== '') || parsed.search || parsed.hash) {
      throw new Error(
        'Invalid CORS_ORIGIN: origins must not include path, query string, or fragment.',
      );
    }

    origins.push(parsed.origin);
  }

  return origins;
}

export function resolveApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const nodeEnv = resolveNodeEnv(env.NODE_ENV);
  const isProduction = nodeEnv === 'production';

  return {
    nodeEnv,
    host: resolveHost(env.HOST),
    port: resolvePort(env.PORT),
    database: parseDatabaseUrl(env.DATABASE_URL, { required: isProduction }),
    redis: parseRedisUrl(env.REDIS_URL),
    corsOrigins: resolveCorsOrigins(env.CORS_ORIGIN, { required: isProduction }),
  };
}

export function sanitizeStartupError(error: unknown): string {
  const raw = error instanceof Error ? error.message : 'Unexpected startup error';

  return raw
    .replace(/([a-z][a-z0-9+.-]*:\/\/)([^/@\s]+)@/gi, '$1[redacted]@')
    .replace(/(Bearer\s+)\S+/gi, '$1[redacted]')
    .replace(
      /\b(password|pass|passwd|secret|token|api[_-]?key|authorization)(\s*[:=]\s*)([^\s,;]+)/gi,
      '$1$2[redacted]',
    )
    .replace(/[\r\n]+/g, ' ')
    .trim();
}
