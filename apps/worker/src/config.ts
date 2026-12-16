import type { ConnectionOptions } from 'bullmq';

export const WORKER_SERVICE_NAME = 'vittamarq-worker';
export const DEFAULT_REDIS_PORT = 6379;
export const DEFAULT_SHUTDOWN_TIMEOUT_MS = 10_000;

export interface RedisConnectionConfig {
  connection: ConnectionOptions;
  safeTarget: string;
  tlsEnabled: boolean;
}

export interface WorkerConfig {
  serviceName: typeof WORKER_SERVICE_NAME;
  redis: RedisConnectionConfig | null;
  shutdownTimeoutMs: number;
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
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid REDIS_URL: port must be an integer between 1 and 65535.');
  }

  let db: number | undefined;
  const rawDb = parsed.pathname.replace(/^\/+/, '');
  if (rawDb.length > 0) {
    const parsedDb = Number(rawDb);
    if (!Number.isInteger(parsedDb) || parsedDb < 0) {
      throw new Error('Invalid REDIS_URL: database index must be a non-negative integer.');
    }
    db = parsedDb;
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

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 100 || parsed > 300_000) {
    throw new Error(
      `Invalid WORKER_SHUTDOWN_TIMEOUT_MS value "${rawTimeout}". Expected an integer between 100 and 300000.`,
    );
  }

  return parsed;
}

export function resolveWorkerConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  return {
    serviceName: WORKER_SERVICE_NAME,
    redis: parseRedisConnection(env.REDIS_URL),
    shutdownTimeoutMs: resolveShutdownTimeoutMs(env.WORKER_SHUTDOWN_TIMEOUT_MS),
  };
}
