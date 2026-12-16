import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { configureApp, resolvePort } from './app.config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const port = resolvePort(process.env.PORT);
  const host = process.env.HOST ?? '127.0.0.1';

  await app.listen(port, host);
}

void bootstrap();
