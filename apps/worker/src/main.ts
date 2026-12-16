import { resolveWorkerConfig } from './config.js';
import { createJsonLogger, createWorkerRuntime, registerSignalHandlers } from './worker.js';

async function bootstrap(): Promise<void> {
  const logger = createJsonLogger();
  const config = resolveWorkerConfig(process.env);
  const runtime = createWorkerRuntime(config, logger);
  const detachSignals = registerSignalHandlers(runtime);

  try {
    await runtime.start();
  } finally {
    await runtime.shutdown('bootstrap_complete');
    detachSignals();
  }
}

void bootstrap().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Unexpected worker startup failure';
  console.error(
    JSON.stringify({
      level: 'error',
      service: 'vittamarq-worker',
      event: 'worker.startup.error',
      message,
      timestamp: new Date().toISOString(),
    }),
  );
  process.exitCode = 1;
});
