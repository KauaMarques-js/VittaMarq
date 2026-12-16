import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_PUBLIC_API_URL,
  DEFAULT_WEB_NODE_ENV,
  resolvePublicApiUrl,
  resolveWebNodeEnv,
  resolveWebPublicConfig,
} from './env.ts';

describe('Web public environment configuration', () => {
  it('uses safe defaults when variables are unset', () => {
    const config = resolveWebPublicConfig({});

    assert.deepEqual(config, {
      nodeEnv: DEFAULT_WEB_NODE_ENV,
      apiUrl: DEFAULT_PUBLIC_API_URL,
    });
  });

  it('normalizes valid NEXT_PUBLIC_API_URL values and ignores server-only keys', () => {
    const input = {
      NODE_ENV: 'production',
      NEXT_PUBLIC_API_URL: 'https://api.vittamarq.com/v1/',
      DATABASE_URL: 'postgresql://admin:secret@127.0.0.1:5432/db',
      REDIS_PASSWORD: 'redis-secret-password',
    };

    const config = resolveWebPublicConfig(input);

    assert.deepEqual(config, {
      nodeEnv: 'production',
      apiUrl: 'https://api.vittamarq.com/v1',
    });
    assert.deepEqual(Object.keys(config).sort(), ['apiUrl', 'nodeEnv']);
  });

  it('rejects invalid NODE_ENV without echoing raw value', () => {
    const secret = 'web-env-secret-123';
    assert.throws(
      () => resolveWebNodeEnv(secret),
      (err: unknown) => {
        assert.ok(err instanceof Error);
        assert.equal(
          err.message,
          'Invalid NODE_ENV: expected "development", "test", or "production".',
        );
        assert.equal(err.message.includes(secret), false);
        return true;
      },
    );
  });

  it('rejects malformed URLs, non-http protocols, credentials, query strings, and fragments without leaking secrets', () => {
    const secret = 'web-public-secret-456';
    const invalidCases = [
      `not-a-url-${secret}`,
      'ftp://127.0.0.1:3001',
      `https://user:${secret}@api.vittamarq.com`,
      `https://api.vittamarq.com?token=${secret}`,
      `https://api.vittamarq.com#${secret}`,
    ];

    for (const candidate of invalidCases) {
      assert.throws(
        () => resolvePublicApiUrl(candidate),
        (err: unknown) => {
          assert.ok(err instanceof Error);
          assert.ok(err.message.includes('Invalid NEXT_PUBLIC_API_URL'));
          assert.equal(err.message.includes(secret), false);
          return true;
        },
      );
    }
  });
});
