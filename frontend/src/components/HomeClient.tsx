'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { BotCard } from '@/components/BotCard';
import { IndicatorCard } from '@/components/IndicatorCard';
import { SignalCard } from '@/components/SignalCard';
import { FilterBar } from '@/components/FilterBar';
import { useLanguage } from '@/components/LanguageProvider';
import { Bot, Indicator, IndicatorCategory, Signal, SignalCategory } from '@/types';
import { INDICATOR_CATEGORY_LABELS, SIGNAL_CATEGORY_LABELS } from '@/lib/fallback-data';
import {
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Zap,
  Bot as BotIcon,
  Activity,
  Radio,
  CheckCircle2,
  BellRing,
  Users,
  ArrowRight,
} from 'lucide-react';

export interface HomeSearchParams {
  type?: string;
  search?: string;
  platform?: string;
  minWinRate?: string;
  category?: string;
  signalCategory?: string;
  sort?: string;
}

interface HomeClientProps {
  bots: Bot[];
  indicators: Indicator[];
  signals: Signal[];
  searchParams: HomeSearchParams;
  showBots: boolean;
  showIndicators: boolean;
  showSignals: boolean;
  apiError?: boolean;
}

function buildCategoryHref(currentParams: HomeSearchParams, categoryValue: string): string {
  const qs = new URLSearchParams();
  if (currentParams.type) qs.set('type', currentParams.type);
  if (currentParams.search) qs.set('search', currentParams.search);
  if (currentParams.platform) qs.set('platform', currentParams.platform);
  if (currentParams.minWinRate) qs.set('minWinRate', currentParams.minWinRate);
  if (currentParams.signalCategory) qs.set('signalCategory', currentParams.signalCategory);
  if (currentParams.sort) qs.set('sort', currentParams.sort);
  if (categoryValue !== 'ALL') qs.set('category', categoryValue);
  const query = qs.toString();
  return query ? `/?${query}#indicators-section` : '/#indicators-section';
}

function buildSignalCategoryHref(
  currentParams: HomeSearchParams,
  signalCategoryValue: string,
): string {
  const qs = new URLSearchParams();
  if (currentParams.type) qs.set('type', currentParams.type);
  if (currentParams.search) qs.set('search', currentParams.search);
  if (currentParams.platform) qs.set('platform', currentParams.platform);
  if (currentParams.minWinRate) qs.set('minWinRate', currentParams.minWinRate);
  if (currentParams.category) qs.set('category', currentParams.category);
  if (currentParams.sort) qs.set('sort', currentParams.sort);
  if (signalCategoryValue !== 'ALL') qs.set('signalCategory', signalCategoryValue);
  const query = qs.toString();
  return query ? `/?${query}#signals-section` : '/#signals-section';
}

export function HomeClient({
  bots,
  indicators,
  signals,
  searchParams,
  showBots,
  showIndicators,
  showSignals,
  apiError = false,
}: HomeClientProps) {
  const { t, locale } = useLanguage();
  const [showAllBots, setShowAllBots] = useState(false);
  const [showAllIndicators, setShowAllIndicators] = useState(false);
  const [showAllSignals, setShowAllSignals] = useState(false);
  const viewAllText =
    locale === 'en' ? 'View all' : locale === 'zh' ? '查看全部' : 'Xem tất cả';
  const collapseText =
    locale === 'en' ? 'Show less' : locale === 'zh' ? '收起' : 'Thu gọn';
  const selectedCategory = searchParams.category || 'ALL';
  const selectedSignalCategory = searchParams.signalCategory || 'ALL';

  const indicatorCategories: Array<{ label: string; value: 'ALL' | IndicatorCategory }> = [
    { label: t.home.indAllCat, value: 'ALL' },
    { label: INDICATOR_CATEGORY_LABELS.SMC_ICT, value: 'SMC_ICT' },
    { label: INDICATOR_CATEGORY_LABELS.TREND_SIGNAL, value: 'TREND_SIGNAL' },
    { label: INDICATOR_CATEGORY_LABELS.VOLUME_FLOW, value: 'VOLUME_FLOW' },
    { label: INDICATOR_CATEGORY_LABELS.OSCILLATOR, value: 'OSCILLATOR' },
    { label: INDICATOR_CATEGORY_LABELS.MULTI_TIMEFRAME, value: 'MULTI_TIMEFRAME' },
  ];

  const signalCategories: Array<{ label: string; value: 'ALL' | SignalCategory }> = [
    { label: t.home.sigAllCat, value: 'ALL' },
    { label: SIGNAL_CATEGORY_LABELS.GOLD_SCALPING, value: 'GOLD_SCALPING' },
    { label: SIGNAL_CATEGORY_LABELS.PROPFIRM_SAFE, value: 'PROPFIRM_SAFE' },
    { label: SIGNAL_CATEGORY_LABELS.SWING_FOREX, value: 'SWING_FOREX' },
    { label: SIGNAL_CATEGORY_LABELS.CRYPTO_INDEX, value: 'CRYPTO_INDEX' },
    { label: SIGNAL_CATEGORY_LABELS.DAY_TRADING, value: 'DAY_TRADING' },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden">
      {apiError && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-3 text-center text-sm text-rose-800">
          Không thể tải dữ liệu sản phẩm từ máy chủ. Vui lòng thử tải lại trang sau ít phút.{' '}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="underline font-bold ml-1 hover:text-rose-950"
          >
            Thử lại
          </button>
        </div>
      )}
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-ocean-50/70 to-indigo-50/50 py-14 sm:py-20 border-b border-ocean-100/80">
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-ocean-300/20 blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-0 w-96 h-96 rounded-full bg-indigo-300/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[36rem] h-48 rounded-full bg-emerald-300/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="w-full">
            {/* Top Intro Copy */}
            <div className="max-w-4xl mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-ocean-900 border border-ocean-200/80 text-[11px] sm:text-xs font-bold mb-4 sm:mb-5 shadow-sm max-w-full">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Sparkles className="w-3.5 h-3.5 text-ocean-600 flex-shrink-0 hidden sm:inline" />
                <span className="truncate">{t.home.heroBadge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-[1.14] mb-4 sm:mb-5">
                {t.home.heroTitle1}{' '}
                <span className="block mt-1 bg-gradient-to-r from-ocean-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                  {t.home.heroTitle2}
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {t.home.heroDescBefore}{' '}
                <strong className="text-slate-900">AllBotHub</strong> {t.home.heroDescAfter}
              </p>
            </div>

            {/* Quick 4-Section Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-8">
              <a
                href="#bots-section"
                className="relative overflow-hidden flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-ocean-600 via-sky-600 to-ocean-800 text-white shadow-lg shadow-ocean-600/25 hover:shadow-xl hover:shadow-ocean-600/35 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-xl pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <BotIcon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
                    {bots.length} {t.home.cardBotBadge}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      {t.home.cardBotTitle}
                    </p>
                    <p className="text-xs text-sky-100 font-medium mt-1">{t.home.cardBotSub}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-sky-100 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>

              <a
                href="#indicators-section"
                className="relative overflow-hidden flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-800 text-white shadow-lg shadow-indigo-600/25 hover:shadow-xl hover:shadow-indigo-600/35 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-xl pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
                    {indicators.length} {t.home.cardIndBadge}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      {t.home.cardIndTitle}
                    </p>
                    <p className="text-xs text-indigo-100 font-medium mt-1">{t.home.cardIndSub}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-100 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>

              <a
                href="#signals-section"
                className="relative overflow-hidden flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 text-white shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-xl pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Radio className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
                    {signals.length} {t.home.cardSigBadge}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      {t.home.cardSigTitle}
                    </p>
                    <p className="text-xs text-emerald-100 font-medium mt-1">{t.home.cardSigSub}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-100 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>

              <Link
                href="/community"
                className="relative overflow-hidden flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/35 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/15 blur-xl pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm whitespace-nowrap">
                    {t.home.cardComBadge}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      {t.home.cardComTitle}
                    </p>
                    <p className="text-xs text-amber-50 font-medium mt-1">{t.home.cardComSub}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-amber-50 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 pt-5 border-t border-ocean-200/60 max-w-3xl">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{t.home.trust1Title}</p>
                  <p className="text-[11px] text-slate-500">{t.home.trust1Sub}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-ocean-100 flex items-center justify-center text-ocean-700 flex-shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{t.home.trust2Title}</p>
                  <p className="text-[11px] text-slate-500">{t.home.trust2Sub}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 flex-shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{t.home.trust3Title}</p>
                  <p className="text-[11px] text-slate-500">{t.home.trust3Sub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Store Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        <Suspense fallback={<div className="h-24 bg-white rounded-2xl animate-pulse" />}>
          <FilterBar />
        </Suspense>

        {/* SECTION 1: BOT EA */}
        {showBots && (
          <section id="bots-section" className="scroll-mt-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ocean-600 to-ocean-900 flex items-center justify-center text-white shadow-md flex-shrink-0">
                  <BotIcon className="w-6 h-6 text-sky-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                      {t.home.botsHeading}
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-ocean-100 text-ocean-800 border border-ocean-200">
                      {t.home.botsBadge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {t.home.botsFoundPrefix} <strong>{bots.length}</strong> {t.home.botsFoundSuffix}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 bg-ocean-50/70 border border-ocean-100 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-ocean-600" />
                <span>
                  {t.home.installFolder}{' '}
                  <code className="font-mono font-bold text-ocean-800">MQL4/5 → Experts</code>
                </span>
              </div>
            </div>

            {bots.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bots.map((bot, idx) => (
                    <div key={bot.id} className={!showAllBots && idx >= 3 ? 'hidden md:block' : ''}>
                      <BotCard bot={bot} />
                    </div>
                  ))}
                </div>
                {bots.length > 3 && (
                  <div className="mt-5 text-center md:hidden">
                    <button
                      type="button"
                      onClick={() => setShowAllBots((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-ocean-600 text-white text-xs font-bold shadow-sm hover:bg-ocean-700 transition-colors"
                    >
                      {showAllBots ? collapseText : `${viewAllText} (${bots.length})`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">{t.home.botsEmpty}</p>
              </div>
            )}
          </section>
        )}

        {/* SECTION 2: INDICATOR */}
        {showIndicators && (
          <section
            id="indicators-section"
            className="scroll-mt-24 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-indigo-50/60 via-white to-white border border-indigo-100 p-4 sm:p-6 lg:p-8 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-5 border-b border-indigo-100">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-slate-900 flex items-center justify-center text-white shadow-md flex-shrink-0">
                  <Activity className="w-6 h-6 text-indigo-200" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                      {t.home.indHeading}
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                      {t.home.indBadge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {t.home.botsFoundPrefix} <strong>{indicators.length}</strong> {t.home.indFoundSuffix}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {t.home.indCommit1}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                  <BellRing className="w-3.5 h-3.5 text-amber-600" />
                  {t.home.indCommit2}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                {t.home.indCatLabel}
              </span>
              {indicatorCategories.map((cat) => {
                const isCatActive = selectedCategory === cat.value;
                return (
                  <Link
                    key={cat.value}
                    href={buildCategoryHref(searchParams, cat.value)}
                    scroll={false}
                    className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                      isCatActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </div>

            {indicators.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {indicators.map((indicator, idx) => (
                    <div
                      key={indicator.id}
                      className={!showAllIndicators && idx >= 3 ? 'hidden md:block' : ''}
                    >
                      <IndicatorCard indicator={indicator} />
                    </div>
                  ))}
                </div>
                {indicators.length > 3 && (
                  <div className="mt-5 text-center md:hidden">
                    <button
                      type="button"
                      onClick={() => setShowAllIndicators((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-sm hover:bg-indigo-700 transition-colors"
                    >
                      {showAllIndicators ? collapseText : `${viewAllText} (${indicators.length})`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">{t.home.indEmpty}</p>
              </div>
            )}
          </section>
        )}

        {/* SECTION 3: SIGNAL */}
        {showSignals && (
          <section
            id="signals-section"
            className="scroll-mt-24 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-emerald-50/60 via-white to-white border border-emerald-200/80 p-4 sm:p-6 lg:p-8 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-5 border-b border-emerald-100">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-900 flex items-center justify-center text-white shadow-md flex-shrink-0">
                  <Radio className="w-6 h-6 text-emerald-100" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                      {t.home.sigHeading}
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {t.home.sigBadge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {t.home.botsFoundPrefix} <strong>{signals.length}</strong> {t.home.sigFoundSuffix}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {t.home.sigCommit1}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-xl">
                  <Users className="w-3.5 h-3.5 text-teal-600" />
                  {t.home.sigCommit2}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                {t.home.sigCatLabel}
              </span>
              {signalCategories.map((cat) => {
                const isCatActive = selectedSignalCategory === cat.value;
                return (
                  <Link
                    key={cat.value}
                    href={buildSignalCategoryHref(searchParams, cat.value)}
                    scroll={false}
                    className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                      isCatActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </div>

            {signals.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {signals.map((signal, idx) => (
                    <div
                      key={signal.id}
                      className={!showAllSignals && idx >= 3 ? 'hidden md:block' : ''}
                    >
                      <SignalCard signal={signal} />
                    </div>
                  ))}
                </div>
                {signals.length > 3 && (
                  <div className="mt-5 text-center md:hidden">
                    <button
                      type="button"
                      onClick={() => setShowAllSignals((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm hover:bg-emerald-700 transition-colors"
                    >
                      {showAllSignals ? collapseText : `${viewAllText} (${signals.length})`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">{t.home.sigEmpty}</p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
