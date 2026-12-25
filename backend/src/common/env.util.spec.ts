import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getRequiredEnv, validateRequiredBackendEnv } from './env.util';

describe('env.util (A9)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('throws when JWT_ACCESS_SECRET is missing', () => {
    delete process.env.JWT_ACCESS_SECRET;
    process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret-test-value';

    expect(() => validateRequiredBackendEnv()).toThrow(/JWT_ACCESS_SECRET/);
    expect(() => getRequiredEnv('JWT_ACCESS_SECRET')).toThrow(/JWT_ACCESS_SECRET/);
  });

  it('throws when JWT_REFRESH_SECRET is missing', () => {
    delete process.env.JWT_REFRESH_SECRET;
    process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
    process.env.JWT_ACCESS_SECRET = 'access-secret-test-value';

    expect(() => validateRequiredBackendEnv()).toThrow(/JWT_REFRESH_SECRET/);
  });

  it('passes when all required backend env vars are present', () => {
    process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
    process.env.JWT_ACCESS_SECRET = 'access-secret-test-value';
    process.env.JWT_REFRESH_SECRET = 'refresh-secret-test-value';

    expect(() => validateRequiredBackendEnv()).not.toThrow();
    expect(getRequiredEnv('JWT_ACCESS_SECRET')).toBe('access-secret-test-value');
  });
});
