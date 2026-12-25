import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Chuẩn hóa và kiểm tra link kiểm chứng (chỉ chấp nhận https thuộc myfxbook.com hoặc mql5.com).
 * Trả về null nếu để trống.
 */
export function normalizeVerifyUrl(raw?: string | null): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new HttpException(
      {
        errorCode: 'VERIFY_URL_INVALID',
        message: 'Link kiểm chứng không hợp lệ (chỉ chấp nhận https từ myfxbook.com hoặc mql5.com)',
      },
      HttpStatus.BAD_REQUEST,
    );
  }

  const host = parsed.hostname.toLowerCase();
  const allowed =
    parsed.protocol === 'https:' &&
    (host === 'myfxbook.com' ||
      host.endsWith('.myfxbook.com') ||
      host === 'mql5.com' ||
      host.endsWith('.mql5.com'));

  if (!allowed) {
    throw new HttpException(
      {
        errorCode: 'VERIFY_URL_INVALID',
        message: 'Link kiểm chứng chỉ chấp nhận địa chỉ https thuộc myfxbook.com hoặc mql5.com',
      },
      HttpStatus.BAD_REQUEST,
    );
  }

  return parsed.toString();
}
