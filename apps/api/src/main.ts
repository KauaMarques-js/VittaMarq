import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { configureApp, resolvePort } from './app.config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = resolvePort(process.env.PORT);
  await app.listen(port);
}

void bootstrap();
