'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bot, Indicator, ProductType, Signal } from '@/types';
import { Toast } from '@/components/ui/Toast';
import { ProductDetailTabs } from '@/components/ProductDetailTabs';
import { PurchasePlanSidebar } from '@/components/PurchasePlanSidebar';
import { ArrowLeft } from 'lucide-react';

interface ProductDetailClientProps {
  productType: ProductType;
  bot?: Bot;
  indicator?: Indicator;
  signal?: Signal;
}

export function ProductDetailClient({
  productType,
  bot,
  indicator,
  signal,
}: ProductDetailClientProps) {
  const [toastMsg, setToastMsg] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const product =
    productType === 'BOT_EA' ? bot : productType === 'INDICATOR' ? indicator : signal;

  if (!product) return null;

  const sectionAnchor =
    productType === 'BOT_EA'
      ? '/#bots-section'
      : productType === 'INDICATOR'
        ? '/#indicators-section'
        : '/#signals-section';

  const sectionLabel =
    productType === 'BOT_EA'
      ? `Bot EA (${product.platform})`
      : productType === 'INDICATOR'
        ? `Indicators (${product.platform})`
        : `Signals (${product.platform})`;

  return (
    <div className="min-h-screen bg-canvas overflow-x-hidden">
      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 max-w-sm">
          <Toast
            type={toastMsg.type}
            message={toastMsg.message}
            onClose={() => setToastMsg(null)}
          />
        </div>
      )}

      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-slate-500">
          <Link
            href="/"
            className="hover:text-ocean-600 transition-colors flex items-center gap-1 font-medium flex-shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            AllBotHub
          </Link>
          <span>/</span>
          <Link
            href={sectionAnchor}
            className="hover:text-ocean-600 transition-colors flex-shrink-0"
          >
            {sectionLabel}
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate">{product.title}</span>
        </div>
      </div>

      {/* Main 12-Col Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-8 min-w-0">
            <ProductDetailTabs
              productType={productType}
              bot={bot}
              indicator={indicator}
              signal={signal}
              onToast={setToastMsg}
            />
          </div>

          <div className="lg:col-span-4 min-w-0">
            <PurchasePlanSidebar
              productType={productType}
              productId={product.id}
              title={product.title}
              price={product.price}
              platform={product.platform}
              version={product.version}
              createdAt={product.createdAt}
              updatedAt={product.updatedAt}
              demoFileKey={product.demoFileKey}
              onToast={setToastMsg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
