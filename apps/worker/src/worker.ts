import type { WorkerConfig } from './config.ts';

export type WorkerState = 'idle' | 'standby' | 'stopping' | 'stopped' | 'timed_out';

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
  pendingResources?: string[];
  error?: string;
}

export type WorkerLogger = (entry: WorkerLogEntry) => void;

export interface ClosableResource {
  name: string;
  close: () => Promise<void>;
}

export interface WorkerStartResult {
  state: 'standby';
  redisConfigured: boolean;
  connected: false;
  queuesRegistered: 0;
}

export interface WorkerShutdownResult {
  status: 'completed' | 'timed_out';
  pendingResources: string[];
}

export function sanitizeErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : 'Unexpected error';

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

function defaultLogger(entry: WorkerLogEntry): void {
  console.log(JSON.stringify(entry));
}

export function createWorker(
  config: WorkerConfig,
  options: {
    logger?: WorkerLogger;
    resources?: ClosableResource[];
  } = {},
) {
  const logger = options.logger ?? defaultLogger;
  const resources = [...(options.resources ?? [])];
  let state: WorkerState = 'idle';
  let shutdownPromise: Promise<WorkerShutdownResult> | null = null;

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
          state: 'standby',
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
        state: 'standby',
        redisConfigured: true,
        connected: false,
        queuesRegistered: 0,
      };
    },

    async shutdown(reason = 'manual'): Promise<WorkerShutdownResult> {
      if (shutdownPromise) {
        return shutdownPromise;
      }

      state = 'stopping';
      log({
        level: 'info',
        event: 'worker.shutdown.start',
        reason,
        message: 'Closing initialized worker resources.',
      });

      const pending = new Set(resources.map((resource) => resource.name));

      shutdownPromise = (async (): Promise<WorkerShutdownResult> => {
        let timedOut = false;

        const closeAll = async (): Promise<void> => {
          for (const resource of [...resources].reverse()) {
            try {
              await resource.close();
            } catch (err) {
              log({
                level: 'error',
                event: 'worker.shutdown.resource_error',
                resource: resource.name,
                error: sanitizeErrorMessage(err),
                message: `Failed to close resource "${resource.name}".`,
              });
            } finally {
              pending.delete(resource.name);
            }
          }
        };

        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([
            closeAll(),
            new Promise<void>((resolve) => {
              timer = setTimeout(() => {
                timedOut = true;
                resolve();
              }, config.shutdownTimeoutMs);
              timer.unref?.();
            }),
          ]);
        } finally {
          if (timer !== undefined) {
            clearTimeout(timer);
          }
        }

        const pendingResources = [...pending];
        if (timedOut && pendingResources.length > 0) {
          state = 'timed_out';
          log({
            level: 'error',
            event: 'worker.shutdown.timeout',
            reason,
            pendingResources,
            message: `Shutdown exceeded ${config.shutdownTimeoutMs}ms with pending resources.`,
          });

          return {
            status: 'timed_out',
            pendingResources,
          };
        }

        state = 'stopped';
        log({
          level: 'info',
          event: 'worker.shutdown.complete',
          reason,
          message: 'Worker shutdown completed.',
        });

        return {
          status: 'completed',
          pendingResources: [],
        };
      })();

      return shutdownPromise;
    },
  };
}
