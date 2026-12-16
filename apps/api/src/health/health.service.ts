import { Injectable } from '@nestjs/common';

export interface HealthStatusResponse {
  status: 'ok';
  service: 'vittamarq-api';
  timestamp: string;
}

export interface ReadinessResponse extends HealthStatusResponse {
  checks: Record<string, never>;
}

@Injectable()
export class HealthService {
  getLiveness(): HealthStatusResponse {
    return {
      status: 'ok',
      service: 'vittamarq-api',
      timestamp: new Date().toISOString(),
    };
  }

  getReadiness(): ReadinessResponse {
    return {
      ...this.getLiveness(),
      checks: {},
    };
  }
}
