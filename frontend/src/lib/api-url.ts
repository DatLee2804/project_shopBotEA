const DEV_DEFAULT_API_URL = 'http://localhost:4000/api/v1';

/**
 * Trả về API Base URL duy nhất cho cả client và server.
 * Ở production bắt buộc phải cấu hình NEXT_PUBLIC_API_URL, không fallback về localhost.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Missing NEXT_PUBLIC_API_URL environment variable in production.',
    );
  }

  return DEV_DEFAULT_API_URL;
}

/**
 * API Base URL cho Server Components (tránh lỗi IPv6 localhost trên Node.js khi dev).
 */
export function getServerApiBaseUrl(): string {
  const url = getApiBaseUrl();
  if (process.env.NODE_ENV !== 'production') {
    return url.replace('://localhost:', '://127.0.0.1:');
  }
  return url;
}
