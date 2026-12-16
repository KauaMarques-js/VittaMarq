import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import type { ConnectionOptions } from 'bullmq';

export const NODE_ENV_VALUES = ['development', 'test', 'production'] as const;
export type NodeEnv = (typeof NODE_ENV_VALUES)[number];

export const WORKER_SERVICE_NAME = 'vittamarq-worker';
export const DEFAULT_NODE_ENV: NodeEnv = 'development';
export const DEFAULT_REDIS_PORT = 6379;
export const DEFAULT_SHUTDOWN_TIMEOUT_MS = 10_000;

export interface RedisConnectionConfig {
  connection: ConnectionOptions;
  safeTarget: string;
  tlsEnabled: boolean;
}

export interface WorkerConfig {
  serviceName: typeof WORKER_SERVICE_NAME;
  nodeEnv: NodeEnv;
  redis: RedisConnectionConfig | null;
  shutdownTimeoutMs: number;
}

function isStrictNonNegativeInteger(value: string): boolean {
  return /^\d+$/.test(value);
}

export function loadLocalEnv(
  envFilePath: string = fileURLToPath(new URL('../../../.env', import.meta.url)),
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

export function parseRedisConnection(rawRedisUrl?: string): RedisConnectionConfig | null {
  const trimmed = rawRedisUrl?.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid REDIS_URL format. Expected redis:// or rediss:// URL.');
  }

  if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') {
    throw new Error(
      `Unsupported REDIS_URL protocol "${parsed.protocol}". Expected "redis:" or "rediss:".`,
    );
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

  let db: number | undefined;
  const rawDb = parsed.pathname.replace(/^\/+/, '');
  if (rawDb.length > 0) {
    if (!isStrictNonNegativeInteger(rawDb)) {
      throw new Error('Invalid REDIS_URL: database index must be a non-negative integer.');
    }
    db = Number(rawDb);
  }

  const tlsEnabled = parsed.protocol === 'rediss:';
  const connection: ConnectionOptions = {
    host: parsed.hostname,
    port,
    maxRetriesPerRequest: null,
    ...(parsed.username ? { username: decodeURIComponent(parsed.username) } : {}),
    ...(parsed.password ? { password: decodeURIComponent(parsed.password) } : {}),
    ...(db !== undefined ? { db } : {}),
    ...(tlsEnabled ? { tls: {} } : {}),
  };

  const dbSuffix = db !== undefined ? `/${db}` : '';
  const safeTarget = `${parsed.protocol}//${parsed.hostname}:${port}${dbSuffix}`;

  return {
    connection,
    safeTarget,
    tlsEnabled,
  };
}

export function resolveShutdownTimeoutMs(rawTimeout?: string): number {
  const trimmed = rawTimeout?.trim();
  if (!trimmed) {
    return DEFAULT_SHUTDOWN_TIMEOUT_MS;
  }

  if (!isStrictNonNegativeInteger(trimmed)) {
    throw new Error(
      'Invalid WORKER_SHUTDOWN_TIMEOUT_MS: expected an integer between 100 and 300000.',
    );
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 100 || parsed > 300_000) {
    throw new Error(
      'Invalid WORKER_SHUTDOWN_TIMEOUT_MS: expected an integer between 100 and 300000.',
    );
  }

  return parsed;
}

export function resolveWorkerConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  return {
    serviceName: WORKER_SERVICE_NAME,
    nodeEnv: resolveNodeEnv(env.NODE_ENV),
    redis: parseRedisConnection(env.REDIS_URL),
    shutdownTimeoutMs: resolveShutdownTimeoutMs(env.WORKER_SHUTDOWN_TIMEOUT_MS),
  };
}
