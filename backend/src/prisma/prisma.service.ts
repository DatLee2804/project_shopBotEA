import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

function buildPrismaDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) return undefined;

  // Trên Vercel serverless, giới hạn 1 connection / lambda để không cạn pool Supabase Session Pooler
  if (process.env.VERCEL === '1') {
    try {
      const parsed = new URL(raw);
      if (!parsed.searchParams.has('connection_limit')) {
        parsed.searchParams.set('connection_limit', '1');
      }
      if (!parsed.searchParams.has('pool_timeout')) {
        parsed.searchParams.set('pool_timeout', '20');
      }
      return parsed.toString();
    } catch {
      return raw;
    }
  }

  return raw;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const url = buildPrismaDatasourceUrl();
    super(url ? { datasources: { db: { url } } } : undefined);
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ Kết nối cơ sở dữ liệu PostgreSQL thành công qua Prisma.');
    } catch (error: any) {
      this.logger.warn(
        `⚠️ Chưa thể kết nối PostgreSQL (${error.message?.split('\n')?.[0] || 'Connection failed'}).`,
      );
    }
  }
}
