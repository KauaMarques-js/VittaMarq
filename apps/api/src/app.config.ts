import { RequestMethod, type INestApplication } from '@nestjs/common';
export { DEFAULT_HOST, DEFAULT_PORT, resolvePort } from './config/env';

export const API_PREFIX = 'api/v1';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX, {
    exclude: [
      { path: 'health/live', method: RequestMethod.GET },
      { path: 'health/ready', method: RequestMethod.GET },
    ],
  });

  app.enableShutdownHooks();
}
