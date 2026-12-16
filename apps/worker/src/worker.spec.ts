import { resolveWorkerConfig } from './config.ts';
import { createWorker, sanitizeErrorMessage, type WorkerLogEntry } from './worker.ts';

describe('sanitizeErrorMessage', () => {
  it('redacts credentials in URIs, bearer tokens, and key-value secrets', () => {
    const err = new Error(
      'Failed connecting to rediss://admin:s3cr3t!@redis.internal:6380/1 with Bearer eyJhbGciOiJIUzI1NiJ9 and password=my-pass token:tok_123',
    );

    const sanitized = sanitizeErrorMessage(err);

    expect(sanitized).toContain('rediss://[redacted]@redis.internal:6380/1');
    expect(sanitized).toContain('Bearer [redacted]');
    expect(sanitized).toContain('password=[redacted]');
    expect(sanitized).toContain('token:[redacted]');
    expect(sanitized).not.toContain('admin');
    expect(sanitized).not.toContain('s3cr3t!');
    expect(sanitized).not.toContain('eyJhbGciOiJIUzI1NiJ9');
    expect(sanitized).not.toContain('my-pass');
    expect(sanitized).not.toContain('tok_123');
  });

  it('normalizes line breaks and falls back safely for non-Error values', () => {
    expect(sanitizeErrorMessage(new Error('line1\nline2\r\nline3'))).toBe('line1 line2 line3');
    expect(sanitizeErrorMessage('raw secret string')).toBe('Unexpected error');
  });
});

describe('createWorker', () => {
  it('starts in explicit standby mode without connecting when REDIS_URL is not configured', async () => {
    const logs: WorkerLogEntry[] = [];
    const config = resolveWorkerConfig({});
    const worker = createWorker(config, { logger: (entry) => logs.push(entry) });

    const result = await worker.start();

    expect(result).toEqual({
      state: 'standby',
      redisConfigured: false,
      connected: false,
      queuesRegistered: 0,
    });
    expect(worker.getState()).toBe('standby');
    expect(logs).toHaveLength(1);
    expect(logs[0]?.event).toBe('worker.standby');
    expect(logs[0]?.redisConfigured).toBe(false);
  });

  it('never logs Redis credentials even when REDIS_URL contains username and password', async () => {
    const logs: WorkerLogEntry[] = [];
    const config = resolveWorkerConfig({
      REDIS_URL: 'rediss://admin:top-secret-password@redis.example.com:6380/1',
    });
    const worker = createWorker(config, { logger: (entry) => logs.push(entry) });

    const result = await worker.start();

    expect(result).toEqual({
      state: 'standby',
      redisConfigured: true,
      connected: false,
      queuesRegistered: 0,
    });

    const serializedLogs = JSON.stringify(logs);
    expect(serializedLogs).toContain('rediss://redis.example.com:6380/1');
    expect(serializedLogs).not.toContain('admin');
    expect(serializedLogs).not.toContain('top-secret-password');
  });

  it('closes initialized resources in LIFO order and makes shutdown idempotent', async () => {
    const logs: WorkerLogEntry[] = [];
    const closedOrder: string[] = [];
    const config = resolveWorkerConfig({});
    const worker = createWorker(config, {
      logger: (entry) => logs.push(entry),
      resources: [
        {
          name: 'first',
          close: async () => {
            closedOrder.push('first');
          },
        },
        {
          name: 'second',
          close: async () => {
            closedOrder.push('second');
          },
        },
      ],
    });

    await worker.start();
    const [firstResult, secondResult] = await Promise.all([
      worker.shutdown('SIGINT'),
      worker.shutdown('SIGTERM'),
    ]);

    expect(closedOrder).toEqual(['second', 'first']);
    expect(firstResult).toEqual({ status: 'completed', pendingResources: [] });
    expect(secondResult).toEqual({ status: 'completed', pendingResources: [] });
    expect(worker.getState()).toBe('stopped');
    expect(logs.filter((entry) => entry.event === 'worker.shutdown.complete')).toHaveLength(1);
  });

  it('sanitizes sensitive resource close errors and finishes remaining resources', async () => {
    const logs: WorkerLogEntry[] = [];
    const closedOrder: string[] = [];
    const config = resolveWorkerConfig({});
    const worker = createWorker(config, {
      logger: (entry) => logs.push(entry),
      resources: [
        {
          name: 'healthy',
          close: async () => {
            closedOrder.push('healthy');
          },
        },
        {
          name: 'broken',
          close: async () => {
            throw new Error(
              'Disconnect failed for redis://svc:secret-pass@10.0.0.5:6379/0 secret=xyz789',
            );
          },
        },
      ],
    });

    await worker.start();
    const result = await worker.shutdown('test');

    expect(closedOrder).toEqual(['healthy']);
    expect(result).toEqual({ status: 'completed', pendingResources: [] });
    expect(worker.getState()).toBe('stopped');

    const errorLog = logs.find((entry) => entry.event === 'worker.shutdown.resource_error');
    expect(errorLog).toBeDefined();
    expect(errorLog?.error).toContain('redis://[redacted]@10.0.0.5:6379/0');
    expect(errorLog?.error).toContain('secret=[redacted]');
    expect(JSON.stringify(logs)).not.toContain('secret-pass');
    expect(JSON.stringify(logs)).not.toContain('xyz789');
  });

  it('reports timed_out and does not log shutdown.complete when resources remain pending', async () => {
    const logs: WorkerLogEntry[] = [];
    let releaseResource: (() => void) | undefined;
    const hangingClose = new Promise<void>((resolve) => {
      releaseResource = resolve;
    });

    const config = resolveWorkerConfig({ WORKER_SHUTDOWN_TIMEOUT_MS: '100' });
    const worker = createWorker(config, {
      logger: (entry) => logs.push(entry),
      resources: [
        {
          name: 'hanging-resource',
          close: () => hangingClose,
        },
      ],
    });

    await worker.start();
    const result = await worker.shutdown('SIGTERM');

    expect(result).toEqual({
      status: 'timed_out',
      pendingResources: ['hanging-resource'],
    });
    expect(worker.getState()).toBe('timed_out');
    expect(logs.some((entry) => entry.event === 'worker.shutdown.timeout')).toBe(true);
    expect(logs.some((entry) => entry.event === 'worker.shutdown.complete')).toBe(false);

    const timeoutLog = logs.find((entry) => entry.event === 'worker.shutdown.timeout');
    expect(timeoutLog?.pendingResources).toEqual(['hanging-resource']);

    releaseResource?.();
  });
});
