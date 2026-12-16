import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it('returns liveness payload', () => {
    const res = controller.getLiveness();
    expect(res.status).toBe('ok');
    expect(res.service).toBe('vittamarq-api');
  });

  it('returns readiness payload', () => {
    const res = controller.getReadiness();
    expect(res.status).toBe('ok');
    expect(res.checks).toEqual({});
  });
});
