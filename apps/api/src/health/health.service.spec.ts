import { DEFAULT_PORT, resolvePort } from '../app.config';
import { HealthService } from './health.service';

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(() => {
    service = new HealthService();
  });

  it('returns liveness status without sensitive fields', () => {
    const result = service.getLiveness();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('vittamarq-api');
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
    expect(Object.keys(result).sort()).toEqual(['service', 'status', 'timestamp']);
  });

  it('returns readiness status with empty checks when no external dependencies exist', () => {
    const result = service.getReadiness();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('vittamarq-api');
    expect(result.checks).toEqual({});
    expect(Object.keys(result).sort()).toEqual(['checks', 'service', 'status', 'timestamp']);
  });
});

describe('resolvePort', () => {
  it('defaults to 3001 when PORT is undefined or empty', () => {
    expect(resolvePort(undefined)).toBe(DEFAULT_PORT);
    expect(resolvePort('')).toBe(DEFAULT_PORT);
  });

  it('accepts a valid integer port', () => {
    expect(resolvePort('4000')).toBe(4000);
  });

  it('throws on invalid PORT values', () => {
    expect(() => resolvePort('abc')).toThrow('Invalid PORT value');
    expect(() => resolvePort('0')).toThrow('Invalid PORT value');
    expect(() => resolvePort('70000')).toThrow('Invalid PORT value');
  });
});
