import { EventEmitter } from 'node:events';
import { resolveWorkerConfig } from './config.js';
import { createWorkerRuntime, registerSignalHandlers, type WorkerLogEntry } from './worker.js';

describe('createWorkerRuntime', () => {
  it('starts in explicit standby mode without connecting when REDIS_URL is not configured', async () => {
    const logs: WorkerLogEntry[] = [];
    const config = resolveWorkerConfig({});
    const runtime = createWorkerRuntime(config, (entry) => logs.push(entry));

    const result = await runtime.start();

    expect(result).toEqual({
      state: 'standby',
      redisConfigured: false,
      connected: false,
      queuesRegistered: 0,
    });
    expect(runtime.getState()).toBe('standby');
    expect(logs).toHaveLength(1);
    expect(logs[0]?.event).toBe('worker.standby');
    expect(logs[0]?.redisConfigured).toBe(false);
  });

  it('never logs Redis credentials even when REDIS_URL contains username and password', async () => {
    const logs: WorkerLogEntry[] = [];
    const config = resolveWorkerConfig({
      REDIS_URL: 'rediss://admin:top-secret-password@redis.example.com:6380/1',
    });
    const runtime = createWorkerRuntime(config, (entry) => logs.push(entry));

    const result = await runtime.start();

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
    const runtime = createWorkerRuntime(config, (entry) => logs.push(entry));

    runtime.registerResource({
      name: 'first',
      close: async () => {
        closedOrder.push('first');
      },
    });
    runtime.registerResource({
      name: 'second',
      close: async () => {
        closedOrder.push('second');
      },
    });

    await runtime.start();
    await Promise.all([runtime.shutdown('SIGINT'), runtime.shutdown('SIGTERM')]);

    expect(closedOrder).toEqual(['second', 'first']);
    expect(runtime.getState()).toBe('stopped');
    expect(logs.filter((entry) => entry.event === 'worker.shutdown.complete')).toHaveLength(1);
  });

  it('continues closing remaining resources when one resource fails to close', async () => {
    const logs: WorkerLogEntry[] = [];
    const closedOrder: string[] = [];
    const config = resolveWorkerConfig({});
    const runtime = createWorkerRuntime(config, (entry) => logs.push(entry));

    runtime.registerResource({
      name: 'healthy',
      close: async () => {
        closedOrder.push('healthy');
      },
    });
    runtime.registerResource({
      name: 'broken',
      close: async () => {
        throw new Error('simulated close failure');
      },
    });

    await runtime.start();
    await runtime.shutdown('test');

    expect(closedOrder).toEqual(['healthy']);
    expect(runtime.getState()).toBe('stopped');
    expect(logs.some((entry) => entry.event === 'worker.shutdown.resource_error')).toBe(true);
  });

  it('detaches signal handlers cleanly after shutdown', async () => {
    const emitter = new EventEmitter();
    const config = resolveWorkerConfig({});
    const runtime = createWorkerRuntime(config, () => undefined);

    const detach = registerSignalHandlers(runtime, emitter);
    expect(emitter.listenerCount('SIGINT')).toBe(1);
    expect(emitter.listenerCount('SIGTERM')).toBe(1);

    emitter.emit('SIGTERM');
    await runtime.shutdown('SIGTERM');
    detach();

    expect(emitter.listenerCount('SIGINT')).toBe(0);
    expect(emitter.listenerCount('SIGTERM')).toBe(0);
    expect(runtime.getState()).toBe('stopped');
  });
});
