import type { MetadataRoute } from 'next';
import { getServerApiBaseUrl } from '@/lib/api-url';
import { getSiteUrl } from '@/lib/server-products';

interface ProductSlugItem {
  slug: string;
  updatedAt?: string;
}

async function fetchSlugs(
  endpoint: 'bots' | 'indicators' | 'signals',
): Promise<ProductSlugItem[]> {
  try {
    const base = getServerApiBaseUrl();
    const res = await fetch(`${base}/${endpoint}?limit=100`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/community`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/vps-guide`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];

  const [bots, indicators, signals] = await Promise.all([
    fetchSlugs('bots'),
    fetchSlugs('indicators'),
    fetchSlugs('signals'),
  ]);

  const botRoutes: MetadataRoute.Sitemap = bots.map((item) => ({
    url: `${siteUrl}/bots/${item.slug}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const indicatorRoutes: MetadataRoute.Sitemap = indicators.map((item) => ({
    url: `${siteUrl}/indicators/${item.slug}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const signalRoutes: MetadataRoute.Sitemap = signals.map((item) => ({
    url: `${siteUrl}/signals/${item.slug}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...botRoutes, ...indicatorRoutes, ...signalRoutes];
}
