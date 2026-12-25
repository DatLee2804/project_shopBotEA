import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { InquiriesService } from './inquiries.service';
import { ProductType } from '@prisma/client';

describe('InquiriesService (B3 Telegram tolerance)', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('still saves inquiry and returns success when Telegram API fails', async () => {
    process.env.TELEGRAM_BOT_TOKEN = 'fake-bot-token';
    process.env.TELEGRAM_CHAT_ID = '123456';

    const fetchMock = vi.fn().mockRejectedValue(new Error('Telegram network timeout'));
    global.fetch = fetchMock as any;

    const savedInquiry = {
      id: 'inq-1',
      fullName: 'Nguyen Van A',
      phone: '0909123456',
      email: 'a@example.com',
      telegram: '@nguyenvana',
      productType: ProductType.BOT_EA,
      productId: 'bot-1',
      productTitle: 'Gold Bot',
      rentalPlan: 'Thuê 1 Tháng',
      capitalRange: '$500 - $2,000',
      note: 'Can tu van',
      status: 'NEW',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const prismaMock = {
      contactRequest: {
        create: vi.fn().mockResolvedValue(savedInquiry),
      },
    } as any;

    const service = new InquiriesService(prismaMock);
    const result = await service.create({
      fullName: 'Nguyen Van A',
      phone: '0909123456',
      email: 'a@example.com',
      telegram: '@nguyenvana',
      productType: ProductType.BOT_EA,
      productId: 'bot-1',
      productTitle: 'Gold Bot',
      rentalPlan: 'Thuê 1 Tháng',
      capitalRange: '$500 - $2,000',
      note: 'Can tu van',
    });

    expect(prismaMock.contactRequest.create).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(true);
    expect(result.data.id).toBe('inq-1');
  });
});
