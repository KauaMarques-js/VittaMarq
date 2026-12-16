import { WORKER_SERVICE_NAME, loadLocalEnv, resolveWorkerConfig } from './config.ts';
import { createWorker, sanitizeErrorMessage } from './worker.ts';

async function bootstrap(): Promise<void> {
  loadLocalEnv();
  const config = resolveWorkerConfig(process.env);
  const worker = createWorker(config);

  const onSigint = (): void => {
    void worker.shutdown('SIGINT');
  };
  const onSigterm = (): void => {
    void worker.shutdown('SIGTERM');
  };

  process.once('SIGINT', onSigint);
  process.once('SIGTERM', onSigterm);

  try {
    await worker.start();
  } finally {
    const result = await worker.shutdown('bootstrap_complete');
    process.off('SIGINT', onSigint);
    process.off('SIGTERM', onSigterm);

    if (result.status === 'timed_out') {
      process.exitCode = 1;
    }
  }
}

void bootstrap().catch((err: unknown) => {
  console.error(
    JSON.stringify({
      level: 'error',
      service: WORKER_SERVICE_NAME,
      event: 'worker.startup.error',
      message: sanitizeErrorMessage(err),
      timestamp: new Date().toISOString(),
    }),
  );
  process.exitCode = 1;
});
