'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Signal } from '@/types';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { signalsApi } from '@/lib/api-client';
import { fallbackSignals } from '@/lib/fallback-data';
import { ProductDetailTabs } from '@/components/ProductDetailTabs';
import { PurchasePlanSidebar } from '@/components/PurchasePlanSidebar';
import { ArrowLeft } from 'lucide-react';

export default function SignalDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [signal, setSignal] = useState<Signal | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  useEffect(() => {
    async function fetchSignal() {
      try {
        const res = await signalsApi.getSignalBySlug(slug);
        if (res.data.success && res.data.data) {
          setSignal(res.data.data);
        } else {
          setSignal(fallbackSignals.find((s) => s.slug === slug) || null);
        }
      } catch {
        setSignal(fallbackSignals.find((s) => s.slug === slug) || null);
      } finally {
        setLoading(false);
      }
    }
    fetchSignal();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-8 h-[560px] bg-slate-200/70 rounded-2xl" />
          <div className="lg:col-span-4 h-[480px] bg-slate-200/70 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!signal) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-slate-900 mb-3">Không tìm thấy kênh Signal này</h1>
        <p className="text-sm text-slate-500 mb-6">
          Kênh tín hiệu không tồn tại hoặc đường dẫn đã thay đổi.
        </p>
        <Link href="/#signals-section">
          <Button variant="primary" className="!bg-emerald-600 hover:!bg-emerald-700">
            Quay lại Danh sách Signal
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}

      {/* Breadcrumb Bar (MQL5 Signals style) */}
      <div className="border-b border-slate-200 bg-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-slate-500">
          <Link
            href="/"
            className="hover:text-emerald-600 transition-colors flex items-center gap-1 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Market
          </Link>
          <span>/</span>
          <Link href="/#signals-section" className="hover:text-emerald-600 transition-colors">
            Signals ({signal.platform})
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate">{signal.title}</span>
        </div>
      </div>

      {/* Balanced 12-Col Layout: 8 Cols (4 Tabs) + 4 Cols (Purchase/Subscribe Box) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8">
            <ProductDetailTabs
              productType="SIGNAL"
              signal={signal}
              onToast={setToastMsg}
            />
          </div>

          <div className="lg:col-span-4">
            <PurchasePlanSidebar
              productType="SIGNAL"
              productId={signal.id}
              title={signal.title}
              price={signal.price}
              platform={signal.platform}
              version={signal.version}
              createdAt={signal.createdAt}
              updatedAt={signal.updatedAt}
              demoFileKey={signal.demoFileKey}
              onToast={setToastMsg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
