import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  DEFAULT_CORS_ORIGIN,
  DEFAULT_HOST,
  DEFAULT_NODE_ENV,
  DEFAULT_PORT,
  loadLocalEnv,
  parseDatabaseUrl,
  parseRedisUrl,
  resolveApiConfig,
  resolveCorsOrigins,
  resolveHost,
  resolveNodeEnv,
  resolvePort,
  sanitizeStartupError,
} from './env';

describe('API environment configuration', () => {
  describe('resolveApiConfig', () => {
    it('applies safe development defaults when env is empty', () => {
      const config = resolveApiConfig({});

      expect(config).toEqual({
        nodeEnv: DEFAULT_NODE_ENV,
        host: DEFAULT_HOST,
        port: DEFAULT_PORT,
        database: null,
        redis: null,
        corsOrigins: [DEFAULT_CORS_ORIGIN],
      });
    });

    it('parses valid overrides including production required variables without leaking credentials in safeTarget', () => {
      const config = resolveApiConfig({
        NODE_ENV: 'production',
        HOST: '0.0.0.0',
        PORT: '4000',
        DATABASE_URL: 'postgresql://app_runtime:db-top-secret@db.internal:5433/vittamarq_prod',
        REDIS_URL: 'rediss://worker:redis-top-secret@redis.internal:6380/1',
        CORS_ORIGIN: 'https://app.vittamarq.com/, https://admin.vittamarq.com',
      });

      expect(config).toEqual({
        nodeEnv: 'production',
        host: '0.0.0.0',
        port: 4000,
        database: {
          url: 'postgresql://app_runtime:db-top-secret@db.internal:5433/vittamarq_prod',
          safeTarget: 'postgresql://db.internal:5433/vittamarq_prod',
        },
        redis: {
          url: 'rediss://worker:redis-top-secret@redis.internal:6380/1',
          safeTarget: 'rediss://redis.internal:6380/1',
          tlsEnabled: true,
        },
        corsOrigins: ['https://app.vittamarq.com', 'https://admin.vittamarq.com'],
      });
      expect(config.database?.safeTarget).not.toContain('db-top-secret');
      expect(config.database?.safeTarget).not.toContain('app_runtime');
      expect(config.redis?.safeTarget).not.toContain('redis-top-secret');
      expect(config.redis?.safeTarget).not.toContain('worker');
    });

    it('requires DATABASE_URL and CORS_ORIGIN in production', () => {
      expect(() =>
        resolveApiConfig({
          NODE_ENV: 'production',
          CORS_ORIGIN: 'https://app.vittamarq.com',
        }),
      ).toThrow('Missing required DATABASE_URL in production environment.');

      expect(() =>
        resolveApiConfig({
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://user:pass@127.0.0.1:5432/vittamarq_prod',
        }),
      ).toThrow('Missing required CORS_ORIGIN in production environment.');
    });
  });

  describe('resolveNodeEnv & resolveHost & resolvePort', () => {
    it('rejects invalid NODE_ENV without echoing raw value', () => {
      const secretInput = 'staging-secret-token-123';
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

    it('rejects invalid HOST containing whitespace without echoing raw value', () => {
      const badHost = '127.0.0.1 secret-host';
      let caught: Error | undefined;
      try {
        resolveHost(badHost);
      } catch (err) {
        caught = err as Error;
      }

      expect(caught).toBeDefined();
      expect(caught?.message).toContain('Invalid HOST value');
      expect(caught?.message).not.toContain(badHost);
    });

    it('rejects out-of-range or non-integer PORT without echoing raw value', () => {
      const badPort = 'secret-port-99999';
      let caught: Error | undefined;
      try {
        resolvePort(badPort);
      } catch (err) {
        caught = err as Error;
      }

      expect(caught).toBeDefined();
      expect(caught?.message).toBe('Invalid PORT value: expected an integer between 1 and 65535.');
      expect(caught?.message).not.toContain(badPort);
      expect(() => resolvePort('0')).toThrow('Invalid PORT value');
      expect(() => resolvePort('65536')).toThrow('Invalid PORT value');
      expect(() => resolvePort('1e3')).toThrow('Invalid PORT value');
      expect(() => resolvePort('3001.5')).toThrow('Invalid PORT value');
    });
  });

  describe('parseDatabaseUrl & parseRedisUrl', () => {
    it('rejects invalid DATABASE_URL without leaking embedded passwords', () => {
      const secret = 'ultra-secret-db-pass-999';
      const invalidCases = [
        `not-a-url-${secret}`,
        `mysql://admin:${secret}@127.0.0.1:3306/vittamarq`,
        `postgresql://admin:${secret}@127.0.0.1:5432/`,
        `postgresql://admin:${secret}@127.0.0.1:5432/db/extra`,
      ];

      for (const candidate of invalidCases) {
        let caught: Error | undefined;
        try {
          parseDatabaseUrl(candidate);
        } catch (err) {
          caught = err as Error;
        }
        expect(caught).toBeDefined();
        expect(caught?.message).not.toContain(secret);
      }
    });

    it('rejects invalid REDIS_URL without leaking embedded passwords', () => {
      const secret = 'ultra-secret-redis-pass-888';
      const invalidCases = [
        `not-a-url-${secret}`,
        `http://user:${secret}@127.0.0.1:6379`,
        `redis://:${secret}@127.0.0.1:6379/not-a-number`,
      ];

      for (const candidate of invalidCases) {
        let caught: Error | undefined;
        try {
          parseRedisUrl(candidate);
        } catch (err) {
          caught = err as Error;
        }
        expect(caught).toBeDefined();
        expect(caught?.message).not.toContain(secret);
      }
    });
  });

  describe('resolveCorsOrigins', () => {
    it('rejects wildcard, credentials, non-http protocols, paths, and empty entries without leaking secrets', () => {
      const secret = 'cors-secret-pass-777';
      const invalidCases = [
        '*',
        'https://*.vittamarq.com',
        `https://user:${secret}@app.vittamarq.com`,
        'ftp://app.vittamarq.com',
        'https://app.vittamarq.com/dashboard',
        'https://app.vittamarq.com?token=abc',
        'https://app.vittamarq.com#section',
        'http://localhost:3000,',
        `not-a-url-${secret}`,
      ];

      for (const candidate of invalidCases) {
        let caught: Error | undefined;
        try {
          resolveCorsOrigins(candidate);
        } catch (err) {
          caught = err as Error;
        }
        expect(caught).toBeDefined();
        expect(caught?.message).toContain('Invalid CORS_ORIGIN');
        expect(caught?.message).not.toContain(secret);
      }
    });
  });

  describe('loadLocalEnv & sanitizeStartupError', () => {
    it('loads .env in development without overwriting already-set env vars and skips in test/production', () => {
      const tempDir = mkdtempSync(path.join(tmpdir(), 'vittamarq-api-env-'));
      const envFile = path.join(tempDir, '.env');
      writeFileSync(envFile, 'VM_TEST_API_NEW=from_file\nVM_TEST_API_EXISTING=from_file\n', 'utf8');

      try {
        const testEnv: NodeJS.ProcessEnv = { NODE_ENV: 'test' };
        const prodEnv: NodeJS.ProcessEnv = { NODE_ENV: 'production' };
        expect(loadLocalEnv(envFile, testEnv)).toBe(false);
        expect(loadLocalEnv(envFile, prodEnv)).toBe(false);
        expect(testEnv.VM_TEST_API_NEW).toBeUndefined();
        expect(prodEnv.VM_TEST_API_NEW).toBeUndefined();

        const devEnv: NodeJS.ProcessEnv = {
          NODE_ENV: 'development',
          VM_TEST_API_EXISTING: 'from_os',
        };
        expect(loadLocalEnv(envFile, devEnv)).toBe(true);
        expect(devEnv.VM_TEST_API_NEW).toBe('from_file');
        expect(devEnv.VM_TEST_API_EXISTING).toBe('from_os');

        expect(loadLocalEnv(path.join(tempDir, 'missing.env'), devEnv)).toBe(false);
      } finally {
        rmSync(tempDir, { recursive: true, force: true });
      }
    });

    it('sanitizes credentials, tokens, and newlines from unexpected startup errors', () => {
      const sanitized = sanitizeStartupError(
        new Error('Connection failed for postgresql://admin:secret123@db:5432/app\nBearer tok456'),
      );

      expect(sanitized).not.toContain('secret123');
      expect(sanitized).not.toContain('tok456');
      expect(sanitized).not.toContain('\n');
      expect(sanitized).toContain('postgresql://[redacted]@db:5432/app');
      expect(sanitized).toContain('Bearer [redacted]');
    });
  });
});
