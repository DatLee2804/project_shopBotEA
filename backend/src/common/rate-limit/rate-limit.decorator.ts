import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rate_limit_rule';

export interface RateLimitRule {
  scope: string;
  limit: number;
  windowSeconds: number;
}

export const RateLimit = (scope: string, limit: number, windowSeconds: number) =>
  SetMetadata(RATE_LIMIT_KEY, { scope, limit, windowSeconds } as RateLimitRule);
