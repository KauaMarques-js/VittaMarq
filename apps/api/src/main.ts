import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { configureApp } from './app.config';
import { AppModule } from './app.module';
import { loadLocalEnv, resolveApiConfig, sanitizeStartupError } from './config/env';

async function bootstrap(): Promise<void> {
  loadLocalEnv();
  const config = resolveApiConfig(process.env);

  const app = await NestFactory.create(AppModule);
  configureApp(app);

  await app.listen(config.port, config.host);
}

void bootstrap().catch((err: unknown) => {
  console.error(
    JSON.stringify({
      level: 'error',
      service: 'vittamarq-api',
      event: 'api.startup.error',
      message: sanitizeStartupError(err),
      timestamp: new Date().toISOString(),
    }),
  );
  process.exitCode = 1;
});
