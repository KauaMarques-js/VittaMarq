import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  DEFAULT_NODE_ENV,
  DEFAULT_REDIS_PORT,
  DEFAULT_SHUTDOWN_TIMEOUT_MS,
  WORKER_SERVICE_NAME,
  loadLocalEnv,
  parseRedisConnection,
  resolveNodeEnv,
  resolveShutdownTimeoutMs,
  resolveWorkerConfig,
} from './config.ts';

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
    const secret = 'worker-secret-password-999';
    let caughtFormat: Error | undefined;
    try {
      parseRedisConnection(`not-a-url-${secret}`);
    } catch (err) {
      caughtFormat = err as Error;
    }
    expect(caughtFormat?.message).toContain('Invalid REDIS_URL format');
    expect(caughtFormat?.message).not.toContain(secret);

    let caughtProtocol: Error | undefined;
    try {
      parseRedisConnection(`http://secret:${secret}@localhost:6379`);
    } catch (err) {
      caughtProtocol = err as Error;
    }
    expect(caughtProtocol?.message).toContain('Unsupported REDIS_URL protocol "http:"');
    expect(caughtProtocol?.message).not.toContain(secret);

    expect(() => parseRedisConnection('redis://127.0.0.1:6379/invalid')).toThrow(
      'database index must be a non-negative integer',
    );
  });
});

describe('resolveNodeEnv', () => {
  it('defaults to development and accepts valid values', () => {
    expect(resolveNodeEnv(undefined)).toBe(DEFAULT_NODE_ENV);
    expect(resolveNodeEnv('')).toBe(DEFAULT_NODE_ENV);
    expect(resolveNodeEnv('test')).toBe('test');
    expect(resolveNodeEnv('production')).toBe('production');
  });

  it('rejects invalid NODE_ENV without echoing raw value', () => {
    const secretInput = 'invalid-env-secret-123';
    let caught: Error | undefined;
    try {
      resolveNodeEnv(secretInput);
    } catch (err) {
      caught = err as Error;
    }

    expect(caught).toBeDefined();
    expect(caught?.message).toBe(
      'Invalid NODE_ENV: expected "development", "test", or "production".',
    );
    expect(caught?.message).not.toContain(secretInput);
  });
});

describe('resolveShutdownTimeoutMs', () => {
  it('returns default timeout when unset', () => {
    expect(resolveShutdownTimeoutMs(undefined)).toBe(DEFAULT_SHUTDOWN_TIMEOUT_MS);
    expect(resolveShutdownTimeoutMs('')).toBe(DEFAULT_SHUTDOWN_TIMEOUT_MS);
  });

  it('accepts valid integer timeouts and rejects out-of-range or non-integer values', () => {
    expect(resolveShutdownTimeoutMs('5000')).toBe(5000);
    expect(() => resolveShutdownTimeoutMs('50')).toThrow('Invalid WORKER_SHUTDOWN_TIMEOUT_MS');
    expect(() => resolveShutdownTimeoutMs('abc')).toThrow('Invalid WORKER_SHUTDOWN_TIMEOUT_MS');
    expect(() => resolveShutdownTimeoutMs('1e3')).toThrow('Invalid WORKER_SHUTDOWN_TIMEOUT_MS');
  });
});

describe('resolveWorkerConfig', () => {
  it('builds a clean config without Redis when REDIS_URL is absent', () => {
    const config = resolveWorkerConfig({});

    expect(config).toEqual({
      serviceName: WORKER_SERVICE_NAME,
      nodeEnv: DEFAULT_NODE_ENV,
      redis: null,
      shutdownTimeoutMs: DEFAULT_SHUTDOWN_TIMEOUT_MS,
    });
  });

  it('loads .env in development without overwriting OS vars and skips in test/production', () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), 'vittamarq-worker-env-'));
    const envFile = path.join(tempDir, '.env');
    writeFileSync(
      envFile,
      'VM_TEST_WORKER_NEW=from_file\nVM_TEST_WORKER_EXISTING=from_file\n',
      'utf8',
    );

    try {
      const testEnv: NodeJS.ProcessEnv = { NODE_ENV: 'test' };
      const prodEnv: NodeJS.ProcessEnv = { NODE_ENV: 'production' };
      expect(loadLocalEnv(envFile, testEnv)).toBe(false);
      expect(loadLocalEnv(envFile, prodEnv)).toBe(false);
      expect(testEnv.VM_TEST_WORKER_NEW).toBeUndefined();
      expect(prodEnv.VM_TEST_WORKER_NEW).toBeUndefined();

      const devEnv: NodeJS.ProcessEnv = {
        NODE_ENV: 'development',
        VM_TEST_WORKER_EXISTING: 'from_os',
      };
      expect(loadLocalEnv(envFile, devEnv)).toBe(true);
      expect(devEnv.VM_TEST_WORKER_NEW).toBe('from_file');
      expect(devEnv.VM_TEST_WORKER_EXISTING).toBe('from_os');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
