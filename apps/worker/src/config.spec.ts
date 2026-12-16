import {
  DEFAULT_REDIS_PORT,
  DEFAULT_SHUTDOWN_TIMEOUT_MS,
  WORKER_SERVICE_NAME,
  parseRedisConnection,
  resolveShutdownTimeoutMs,
  resolveWorkerConfig,
} from './config.js';

describe('parseRedisConnection', () => {
  it('returns null when REDIS_URL is missing or blank', () => {
    expect(parseRedisConnection(undefined)).toBeNull();
    expect(parseRedisConnection('')).toBeNull();
    expect(parseRedisConnection('   ')).toBeNull();
  });

  it('parses a standard redis URL with defaults', () => {
    const result = parseRedisConnection('redis://127.0.0.1');

    expect(result).toEqual({
      connection: {
        host: '127.0.0.1',
        port: DEFAULT_REDIS_PORT,
        maxRetriesPerRequest: null,
      },
      safeTarget: 'redis://127.0.0.1:6379',
      tlsEnabled: false,
    });
  });

  it('parses credentials, database index, and TLS without exposing secrets in safeTarget', () => {
    const result = parseRedisConnection('rediss://worker-user:super-secret@redis.internal:6380/2');

    expect(result).toEqual({
      connection: {
        host: 'redis.internal',
        port: 6380,
        username: 'worker-user',
        password: 'super-secret',
        db: 2,
        tls: {},
        maxRetriesPerRequest: null,
      },
      safeTarget: 'rediss://redis.internal:6380/2',
      tlsEnabled: true,
    });
    expect(result?.safeTarget).not.toContain('worker-user');
    expect(result?.safeTarget).not.toContain('super-secret');
  });

  it('throws without echoing credentials on invalid URL or protocol', () => {
    expect(() => parseRedisConnection('not-a-url')).toThrow('Invalid REDIS_URL format');
    expect(() => parseRedisConnection('http://secret:pass@localhost:6379')).toThrow(
      'Unsupported REDIS_URL protocol "http:"',
    );
    expect(() => parseRedisConnection('redis://127.0.0.1:6379/invalid')).toThrow(
      'database index must be a non-negative integer',
    );
  });
});

describe('resolveShutdownTimeoutMs', () => {
  it('returns default timeout when unset', () => {
    expect(resolveShutdownTimeoutMs(undefined)).toBe(DEFAULT_SHUTDOWN_TIMEOUT_MS);
    expect(resolveShutdownTimeoutMs('')).toBe(DEFAULT_SHUTDOWN_TIMEOUT_MS);
  });

  it('accepts valid integer timeouts and rejects out-of-range values', () => {
    expect(resolveShutdownTimeoutMs('5000')).toBe(5000);
    expect(() => resolveShutdownTimeoutMs('50')).toThrow('Invalid WORKER_SHUTDOWN_TIMEOUT_MS');
    expect(() => resolveShutdownTimeoutMs('abc')).toThrow('Invalid WORKER_SHUTDOWN_TIMEOUT_MS');
  });
});

describe('resolveWorkerConfig', () => {
  it('builds a clean config without Redis when REDIS_URL is absent', () => {
    const config = resolveWorkerConfig({});

    expect(config).toEqual({
      serviceName: WORKER_SERVICE_NAME,
      redis: null,
      shutdownTimeoutMs: DEFAULT_SHUTDOWN_TIMEOUT_MS,
    });
  });
});
