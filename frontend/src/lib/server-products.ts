import { Bot, Indicator, Signal } from '@/types';
import { getServerApiBaseUrl } from '@/lib/api-url';

export type ServerFetchResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'not_found' }
  | { status: 'error' };

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://www.allbothub.com'
  ).replace(/\/+$/, '');
}

async function fetchSingleProduct<T>(
  endpoint: 'bots' | 'indicators' | 'signals',
  slug: string,
): Promise<ServerFetchResult<T>> {
  try {
    const base = getServerApiBaseUrl();
    const res = await fetch(`${base}/${endpoint}/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 404) {
      return { status: 'not_found' };
    }
    if (!res.ok) {
      return { status: 'error' };
    }

    const json = await res.json();
    if (json?.success && json?.data) {
      return { status: 'ok', data: json.data as T };
    }
    return { status: 'not_found' };
  } catch {
    return { status: 'error' };
  }
}

export function fetchBotBySlug(slug: string): Promise<ServerFetchResult<Bot>> {
  return fetchSingleProduct<Bot>('bots', slug);
}

export function fetchIndicatorBySlug(
  slug: string,
): Promise<ServerFetchResult<Indicator>> {
  return fetchSingleProduct<Indicator>('indicators', slug);
}

export function fetchSignalBySlug(
  slug: string,
): Promise<ServerFetchResult<Signal>> {
  return fetchSingleProduct<Signal>('signals', slug);
}
