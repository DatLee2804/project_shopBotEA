import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchSignalBySlug, getSiteUrl } from '@/lib/server-products';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { Button } from '@/components/ui/Button';

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const res = await fetchSignalBySlug(params.slug);
  const canonical = `${getSiteUrl()}/signals/${encodeURIComponent(params.slug)}`;

  if (res.status !== 'ok') {
    return {
      title: 'Signal — AllBotHub',
      alternates: { canonical },
    };
  }

  const signal = res.data;
  return {
    title: `${signal.title} (${signal.platform}) — Signal | AllBotHub`,
    description: signal.shortDesc,
    alternates: { canonical },
    openGraph: {
      title: `${signal.title} — AllBotHub`,
      description: signal.shortDesc,
      url: canonical,
      type: 'website',
      ...(signal.thumbnailUrl
        ? { images: [{ url: signal.thumbnailUrl, alt: signal.title }] }
        : {}),
    },
  };
}

export default async function SignalDetailPage({ params }: PageProps) {
  const res = await fetchSignalBySlug(params.slug);

  if (res.status === 'not_found') {
    notFound();
  }

  if (res.status === 'error') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">
          Tạm thời không thể tải thông tin kênh Signal
        </h1>
        <p className="text-sm text-slate-600">
          Máy chủ đang bận hoặc mất kết nối. Vui lòng tải lại trang sau ít phút.
        </p>
        <div className="flex justify-center gap-3">
          <Link href={`/signals/${encodeURIComponent(params.slug)}`}>
            <Button variant="primary">Thử lại</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <ProductDetailClient productType="SIGNAL" signal={res.data} />;
}
