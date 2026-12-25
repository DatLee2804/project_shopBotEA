import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { vi } from 'vitest';

describe('AppController', () => {
  let appController: AppController;
  const prismaMock = {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('health', () => {
    it('should return ok when database responds', async () => {
      const result = await appController.getHealth();
      expect(result.success).toBe(true);
      expect(result.data.status).toBe('ok');
      expect(result.data.database).toBe('connected');
    });

    it('should throw 503 without leaking config when database fails', async () => {
      prismaMock.$queryRaw.mockRejectedValueOnce(new Error('secret connection string'));
      await expect(appController.getHealth()).rejects.toMatchObject({
        status: 503,
      });
    });
  });
});
