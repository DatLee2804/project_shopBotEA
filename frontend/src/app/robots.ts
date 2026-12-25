import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/server-products';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/dashboard/', '/login', '/register'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
