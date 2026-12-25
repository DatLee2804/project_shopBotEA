import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StorageService } from './storage.service';

describe('StorageService (C1-C3)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.S3_ENDPOINT;
    delete process.env.S3_BUCKET_NAME;
    delete process.env.S3_ACCESS_KEY_ID;
    delete process.env.S3_SECRET_ACCESS_KEY;
    delete process.env.AWS_ACCESS_KEY_ID;
    delete process.env.AWS_SECRET_ACCESS_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('rejects non .ex4/.ex5 extensions and oversized files', () => {
    const service = new StorageService();
    expect(() => service.validateExecutableFile('malware.exe', 1024)).toThrow();
    expect(() => service.validateExecutableFile('bot.ex5', 30 * 1024 * 1024)).toThrow();
    expect(service.validateExecutableFile('bot.ex4', 1024)).toBe('.ex4');
    expect(service.validateExecutableFile('bot.ex5', 1024)).toBe('.ex5');
  });

  it('throws clear error instead of returning fake storage.oceanea.com link when R2 is unconfigured', async () => {
    const service = new StorageService();
    await expect(service.getPresignedDownloadUrl('bots/1/test.ex5')).rejects.toMatchObject({
      status: 503,
    });
  });

  it('returns 404 pending message when fileKey is empty', async () => {
    const service = new StorageService();
    await expect(service.getPresignedDownloadUrl('')).rejects.toMatchObject({
      status: 404,
    });
  });
});
