import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchBotBySlug, getSiteUrl } from '@/lib/server-products';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { Button } from '@/components/ui/Button';

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const res = await fetchBotBySlug(params.slug);
  const canonical = `${getSiteUrl()}/bots/${encodeURIComponent(params.slug)}`;

  if (res.status !== 'ok') {
    return {
      title: 'Bot EA — AllBotHub',
      alternates: { canonical },
    };
  }

  const bot = res.data;
  return {
    title: `${bot.title} (${bot.platform}) — Bot EA | AllBotHub`,
    description: bot.shortDesc,
    alternates: { canonical },
    openGraph: {
      title: `${bot.title} — AllBotHub`,
      description: bot.shortDesc,
      url: canonical,
      type: 'website',
      ...(bot.thumbnailUrl ? { images: [{ url: bot.thumbnailUrl, alt: bot.title }] } : {}),
    },
  };
}

export default async function BotDetailPage({ params }: PageProps) {
  const res = await fetchBotBySlug(params.slug);

  if (res.status === 'not_found') {
    notFound();
  }

  if (res.status === 'error') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">
          Tạm thời không thể tải thông tin sản phẩm
        </h1>
        <p className="text-sm text-slate-600">
          Máy chủ đang bận hoặc mất kết nối. Vui lòng tải lại trang sau ít phút.
        </p>
        <div className="flex justify-center gap-3">
          <Link href={`/bots/${encodeURIComponent(params.slug)}`}>
            <Button variant="primary">Thử lại</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <ProductDetailClient productType="BOT_EA" bot={res.data} />;
}
