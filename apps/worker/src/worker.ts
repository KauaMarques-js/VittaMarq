import type { WorkerConfig } from './config.js';

export type WorkerState = 'idle' | 'standby' | 'stopping' | 'stopped';

export interface WorkerLogEntry {
  level: 'info' | 'warn' | 'error';
  service: string;
  event: string;
  message: string;
  timestamp: string;
  redisConfigured?: boolean;
  redisTarget?: string;
  reason?: string;
  resource?: string;
  error?: string;
}

export type WorkerLogger = (entry: WorkerLogEntry) => void;

export interface ClosableResource {
  name: string;
  close: () => Promise<void>;
}

export interface WorkerStartResult {
  state: WorkerState;
  redisConfigured: boolean;
  connected: false;
  queuesRegistered: 0;
}

export interface WorkerRuntime {
  readonly config: WorkerConfig;
  getState(): WorkerState;
  registerResource(resource: ClosableResource): void;
  start(): Promise<WorkerStartResult>;
  shutdown(reason?: string): Promise<void>;
}

export function createJsonLogger(write: (line: string) => void = console.log): WorkerLogger {
  return (entry) => {
    write(JSON.stringify(entry));
  };
}

export function createWorkerRuntime(
  config: WorkerConfig,
  logger: WorkerLogger = createJsonLogger(),
): WorkerRuntime {
  let state: WorkerState = 'idle';
  let shutdownPromise: Promise<void> | null = null;
  const resources: ClosableResource[] = [];

  const log = (entry: Omit<WorkerLogEntry, 'service' | 'timestamp'>): void => {
    logger({
      service: config.serviceName,
      timestamp: new Date().toISOString(),
      ...entry,
    });
  };

  return {
    config,

    getState(): WorkerState {
      return state;
    },

    registerResource(resource: ClosableResource): void {
      resources.push(resource);
    },

    async start(): Promise<WorkerStartResult> {
      if (state !== 'idle') {
        throw new Error(`Cannot start worker from state "${state}".`);
      }

      state = 'standby';

      if (config.redis === null) {
        log({
          level: 'info',
          event: 'worker.standby',
          redisConfigured: false,
          message:
            'REDIS_URL is not configured. No Redis connection was attempted and no queues are active.',
        });

        return {
          state,
          redisConfigured: false,
          connected: false,
          queuesRegistered: 0,
        };
      }

      log({
        level: 'info',
        event: 'worker.standby',
        redisConfigured: true,
        redisTarget: config.redis.safeTarget,
        message:
          'Redis connection configuration parsed, but automatic connection and queue consumers are not active in this foundation stage.',
      });

      return {
        state,
        redisConfigured: true,
        connected: false,
        queuesRegistered: 0,
      };
    },

    async shutdown(reason = 'manual'): Promise<void> {
      if (shutdownPromise) {
        return shutdownPromise;
      }

      if (state === 'stopped') {
        return;
      }

      state = 'stopping';
      log({
        level: 'info',
        event: 'worker.shutdown.start',
        reason,
        message: 'Closing initialized worker resources.',
      });

      shutdownPromise = (async () => {
        const closeAll = async (): Promise<void> => {
          for (const resource of [...resources].reverse()) {
            try {
              await resource.close();
            } catch (err) {
              const message = err instanceof Error ? err.message : 'Unknown resource close error';
              log({
                level: 'error',
                event: 'worker.shutdown.resource_error',
                resource: resource.name,
                error: message,
                message: `Failed to close resource "${resource.name}".`,
              });
            }
          }
        };

        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            closeAll(),
            new Promise<void>((resolve) => {
              timer = setTimeout(() => {
                log({
                  level: 'warn',
                  event: 'worker.shutdown.timeout',
                  reason,
                  message: `Shutdown exceeded ${config.shutdownTimeoutMs}ms timeout.`,
                });
                resolve();
              }, config.shutdownTimeoutMs);
            }),
          ]);
        } finally {
          if (timer !== undefined) {
            clearTimeout(timer);
          }
          resources.length = 0;
          state = 'stopped';
          log({
            level: 'info',
            event: 'worker.shutdown.complete',
            reason,
            message: 'Worker shutdown completed.',
          });
        }
      })();

      return shutdownPromise;
    },
  };
}

export interface SignalTarget {
  once(event: 'SIGINT' | 'SIGTERM', listener: () => void): unknown;
  off(event: 'SIGINT' | 'SIGTERM', listener: () => void): unknown;
}

export function registerSignalHandlers(
  runtime: WorkerRuntime,
  target: SignalTarget = process,
): () => void {
  const onSigint = (): void => {
    void runtime.shutdown('SIGINT');
  };
  const onSigterm = (): void => {
    void runtime.shutdown('SIGTERM');
  };

  target.once('SIGINT', onSigint);
  target.once('SIGTERM', onSigterm);

  return () => {
    target.off('SIGINT', onSigint);
    target.off('SIGTERM', onSigterm);
  };
}
