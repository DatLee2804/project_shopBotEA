import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { RATE_LIMIT_KEY, RateLimitRule } from './rate-limit.decorator';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rule = this.reflector.getAllAndOverride<RateLimitRule>(RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!rule) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const forwarded = req.headers?.['x-forwarded-for'];
    const clientIp =
      (Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0]
          : req.ip || req.socket?.remoteAddress || 'unknown'
      ).trim();

    const key = `${rule.scope}:${clientIp}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + rule.windowSeconds * 1000);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.rateLimitBucket.findUnique({ where: { key } });

        if (!existing || existing.expiresAt <= now) {
          return tx.rateLimitBucket.upsert({
            where: { key },
            create: { key, count: 1, windowStart: now, expiresAt },
            update: { count: 1, windowStart: now, expiresAt },
          });
        }

        return tx.rateLimitBucket.update({
          where: { key },
          data: { count: { increment: 1 } },
        });
      });

      if (result.count > rule.limit) {
        throw new HttpException(
          {
            errorCode: 'RATE_001',
            message: 'Quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau.',
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    } catch (err) {
      if (err instanceof HttpException) throw err;
      // Do not fail open silently on unexpected non-DB errors, but if DB is down let downstream handle 503
    }

    return true;
  }
}
