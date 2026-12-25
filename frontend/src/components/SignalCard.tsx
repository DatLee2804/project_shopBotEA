'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Signal } from '@/types';
import { Badge } from './ui/Badge';
import { useLanguage } from './LanguageProvider';
import { formatCurrency } from '@/lib/utils';
import { SIGNAL_CATEGORY_LABELS, SIGNAL_RISK_LABELS } from '@/lib/fallback-data';
import {
  Radio,
  TrendingUp,
  ArrowRight,
  Server,
  ShieldCheck,
  Clock,
} from 'lucide-react';

interface SignalCardProps {
  signal: Signal;
}

export function SignalCard({ signal }: SignalCardProps) {
  const { t } = useLanguage();
  const categoryLabel = SIGNAL_CATEGORY_LABELS[signal.category] || signal.category;
  const riskLabel = SIGNAL_RISK_LABELS[signal.riskLevel] || signal.riskLevel;

  const riskBadgeClass =
    signal.riskLevel === 'LOW'
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : signal.riskLevel === 'MEDIUM'
        ? 'text-amber-700 bg-amber-50 border-amber-200'
        : 'text-rose-700 bg-rose-50 border-rose-200';

  return (
    <div className="group flex flex-col bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-44 w-full bg-gradient-to-tr from-emerald-950 via-slate-900 to-teal-900 overflow-hidden">
        {signal.thumbnailUrl ? (
          <Image
            src={signal.thumbnailUrl}
            alt={signal.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
            unoptimized={signal.thumbnailUrl.startsWith('data:')}
            className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-emerald-300/60">
            <Radio className="w-12 h-12 stroke-[1.5]" />
            <span className="text-xs font-semibold text-emerald-200 mt-1">AllBotHub Live Signal</span>
          </div>
        )}

        {/* Top Left Badges: Product Type + Platform + Weeks Live */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 bg-emerald-600/95 backdrop-blur-md text-white text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
            <Radio className="w-3 h-3" />
            Signal
          </span>
          <Badge platform={signal.platform} />
          {signal.verifyUrl ? (
            <span className="bg-emerald-900/80 backdrop-blur-md text-emerald-100 text-xs font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              Verified
            </span>
          ) : (
            <span className="bg-black/60 backdrop-blur-md text-white text-xs px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-300" />
              {signal.weeksActive}w
            </span>
          )}
        </div>

        {/* Free Tag */}
        {Number(signal.price) === 0 && (
          <div className="absolute top-3 right-3 bg-profit text-white text-xs font-bold px-2.5 py-0.5 rounded-full shadow-sm">
            {t.card.freeTag}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          {/* Category & Risk Pill */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              {categoryLabel}
            </span>

            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${riskBadgeClass}`}>
              {riskLabel}
            </span>
          </div>

          {/* Title */}
          <Link href={`/signals/${signal.slug}`}>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1 mb-1">
              {signal.title}
            </h3>
          </Link>

          {/* Broker Server line */}
          <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mb-2">
            <Server className="w-3 h-3 text-slate-400" />
            {t.card.brokerServer} <span className="font-mono text-slate-600">{signal.brokerServer}</span> • {t.card.minCapital}{' '}
            <strong className="text-slate-700">${signal.minDeposit}</strong>
          </p>

          {/* Short description */}
          <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
            {signal.shortDesc}
          </p>
        </div>

        <div>
          {/* Signal Specific Live Metrics Box (Growth / Monthly / Max DD) */}
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100/80 mb-4">
            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-xs uppercase font-bold text-slate-400">{t.card.growth}</span>
              <span className="text-xs font-extrabold text-profit mt-0.5">
                +{signal.growthPercent}%
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center border-x border-emerald-100 px-1">
              <span className="text-xs uppercase font-bold text-slate-400">{t.card.monthlyAvg}</span>
              <span className="text-xs font-extrabold text-emerald-700 mt-0.5">
                +{signal.monthlyAvg}%
              </span>
            </div>

            <div className="flex flex-col items-center justify-center text-center px-1">
              <span className="text-xs uppercase font-bold text-slate-400">Max DD</span>
              <span className="text-xs font-extrabold text-drawdown mt-0.5">
                {signal.maxDrawdown}%
              </span>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                {Number(signal.price) === 0 ? t.card.freeCopy : t.card.copyFee}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-black text-slate-900">
                  {Number(signal.price) === 0 ? t.detail.freeLabel : formatCurrency(signal.price)}
                </span>
                {Number(signal.price) > 0 && (
                  <span className="text-xs text-slate-400 font-medium">{t.card.perMonth}</span>
                )}
              </div>
            </div>

            <Link
              href={`/signals/${signal.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all duration-200 shadow-sm"
            >
              {t.card.detailsBtn}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
