import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../src/app.config';
import { AppModule } from '../src/app.module';

describe('Health endpoints (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health/live returns 200 without global prefix', async () => {
    const response = await request(app.getHttpServer()).get('/health/live').expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      service: 'vittamarq-api',
      timestamp: expect.any(String),
    });
    expect(Object.keys(response.body).sort()).toEqual(['service', 'status', 'timestamp']);
  });

  it('GET /health/ready returns 200 with empty checks', async () => {
    const response = await request(app.getHttpServer()).get('/health/ready').expect(200);

    expect(response.body).toEqual({
      status: 'ok',
      service: 'vittamarq-api',
      timestamp: expect.any(String),
      checks: {},
    });
    expect(Object.keys(response.body).sort()).toEqual(['checks', 'service', 'status', 'timestamp']);
  });

  it('GET /api/v1/health/live returns 404 because health routes are excluded from prefix', async () => {
    await request(app.getHttpServer()).get('/api/v1/health/live').expect(404);
  });

  it('GET /non-existent returns 404', async () => {
    await request(app.getHttpServer()).get('/non-existent').expect(404);
  });
});
