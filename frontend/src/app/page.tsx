import React, { Suspense } from 'react';
import Link from 'next/link';
import { BotCard } from '@/components/BotCard';
import { IndicatorCard } from '@/components/IndicatorCard';
import { SignalCard } from '@/components/SignalCard';
import { FilterBar } from '@/components/FilterBar';
import { Bot, Indicator, IndicatorCategory, Signal, SignalCategory } from '@/types';
import {
  fallbackBots,
  fallbackIndicators,
  fallbackSignals,
  INDICATOR_CATEGORY_LABELS,
  SIGNAL_CATEGORY_LABELS,
} from '@/lib/fallback-data';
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

interface HomePageProps {
  searchParams: {
    type?: string;
    search?: string;
    platform?: string;
    minWinRate?: string;
    category?: string;
    signalCategory?: string;
    sort?: string;
  };
}

function getBaseApi(): string {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000/api/v1').replace(
    'localhost',
    '127.0.0.1',
  );
}

async function getBots(params: HomePageProps['searchParams']): Promise<Bot[]> {
  try {
    const url = new URL(`${getBaseApi()}/bots`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.minWinRate) url.searchParams.set('minWinRate', params.minWinRate);
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error('Backend bots unavailable');
    const json = await res.json();
    if (Array.isArray(json.data) && json.data.length > 0) return json.data;
    return filterLocalBots(params);
  } catch {
    return filterLocalBots(params);
  }
}

function filterLocalBots(params: HomePageProps['searchParams']): Bot[] {
  let list = [...fallbackBots];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (b) => b.title.toLowerCase().includes(q) || b.shortDesc.toLowerCase().includes(q),
    );
  }
  if (params.platform && params.platform !== 'ALL') {
    list = list.filter((b) => b.platform === params.platform || b.platform === 'BOTH');
  }
  if (params.minWinRate) {
    list = list.filter((b) => b.winRate >= parseFloat(params.minWinRate!));
  }
  if (params.sort === 'price_asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (params.sort === 'popular') {
    list.sort((a, b) => b.winRate - a.winRate);
  }
  return list;
}

async function getIndicators(params: HomePageProps['searchParams']): Promise<Indicator[]> {
  try {
    const url = new URL(`${getBaseApi()}/indicators`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.category && params.category !== 'ALL') url.searchParams.set('category', params.category);
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error('Backend indicators unavailable');
    const json = await res.json();
    if (Array.isArray(json.data) && json.data.length > 0) return json.data;
    return filterLocalIndicators(params);
  } catch {
    return filterLocalIndicators(params);
  }
}

function filterLocalIndicators(params: HomePageProps['searchParams']): Indicator[] {
  let list = [...fallbackIndicators];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (ind) => ind.title.toLowerCase().includes(q) || ind.shortDesc.toLowerCase().includes(q),
    );
  }
  if (params.platform && params.platform !== 'ALL') {
    list = list.filter((ind) => ind.platform === params.platform || ind.platform === 'BOTH');
  }
  if (params.category && params.category !== 'ALL') {
    list = list.filter((ind) => ind.category === params.category);
  }
  if (params.sort === 'price_asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (params.sort === 'popular') {
    list.sort((a, b) => b.accuracyRate - a.accuracyRate);
  }
  return list;
}

async function getSignals(params: HomePageProps['searchParams']): Promise<Signal[]> {
  try {
    const url = new URL(`${getBaseApi()}/signals`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.signalCategory && params.signalCategory !== 'ALL') {
      url.searchParams.set('category', params.signalCategory);
    }
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      next: { revalidate: 10 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) throw new Error('Backend signals unavailable');
    const json = await res.json();
    if (Array.isArray(json.data) && json.data.length > 0) return json.data;
    return filterLocalSignals(params);
  } catch {
    return filterLocalSignals(params);
  }
}

function filterLocalSignals(params: HomePageProps['searchParams']): Signal[] {
  let list = [...fallbackSignals];
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (sig) => sig.title.toLowerCase().includes(q) || sig.shortDesc.toLowerCase().includes(q),
    );
  }
  if (params.platform && params.platform !== 'ALL') {
    list = list.filter((sig) => sig.platform === params.platform || sig.platform === 'BOTH');
  }
  if (params.signalCategory && params.signalCategory !== 'ALL') {
    list = list.filter((sig) => sig.category === params.signalCategory);
  }
  if (params.sort === 'price_asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (params.sort === 'popular') {
    list.sort((a, b) => b.growthPercent - a.growthPercent);
  }
  return list;
}

function buildCategoryHref(
  currentParams: HomePageProps['searchParams'],
  categoryValue: string,
): string {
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
  currentParams: HomePageProps['searchParams'],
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

export default async function HomePage({ searchParams }: HomePageProps) {
  const activeType = searchParams.type || 'ALL';
  const showBots = activeType === 'ALL' || activeType === 'BOT_EA';
  const showIndicators = activeType === 'ALL' || activeType === 'INDICATOR';
  const showSignals = activeType === 'ALL' || activeType === 'SIGNAL';

  const [bots, indicators, signals] = await Promise.all([
    showBots ? getBots(searchParams) : Promise.resolve([]),
    showIndicators ? getIndicators(searchParams) : Promise.resolve([]),
    showSignals ? getSignals(searchParams) : Promise.resolve([]),
  ]);

  const selectedCategory = searchParams.category || 'ALL';
  const selectedSignalCategory = searchParams.signalCategory || 'ALL';

  const indicatorCategories: Array<{ label: string; value: 'ALL' | IndicatorCategory }> = [
    { label: 'Tất cả chỉ báo', value: 'ALL' },
    { label: INDICATOR_CATEGORY_LABELS.SMC_ICT, value: 'SMC_ICT' },
    { label: INDICATOR_CATEGORY_LABELS.TREND_SIGNAL, value: 'TREND_SIGNAL' },
    { label: INDICATOR_CATEGORY_LABELS.VOLUME_FLOW, value: 'VOLUME_FLOW' },
    { label: INDICATOR_CATEGORY_LABELS.OSCILLATOR, value: 'OSCILLATOR' },
    { label: INDICATOR_CATEGORY_LABELS.MULTI_TIMEFRAME, value: 'MULTI_TIMEFRAME' },
  ];

  const signalCategories: Array<{ label: string; value: 'ALL' | SignalCategory }> = [
    { label: 'Tất cả tín hiệu', value: 'ALL' },
    { label: SIGNAL_CATEGORY_LABELS.GOLD_SCALPING, value: 'GOLD_SCALPING' },
    { label: SIGNAL_CATEGORY_LABELS.PROPFIRM_SAFE, value: 'PROPFIRM_SAFE' },
    { label: SIGNAL_CATEGORY_LABELS.SWING_FOREX, value: 'SWING_FOREX' },
    { label: SIGNAL_CATEGORY_LABELS.CRYPTO_INDEX, value: 'CRYPTO_INDEX' },
    { label: SIGNAL_CATEGORY_LABELS.DAY_TRADING, value: 'DAY_TRADING' },
  ];

  return (
    <div className="min-h-screen">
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
                <span className="truncate">ShopBotAZ Official • Giải pháp Giao dịch Thuật toán MT4 / MT5</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-[1.14] mb-4 sm:mb-5">
                Tự Động Hóa Lợi Nhuận Với{' '}
                <span className="block mt-1 bg-gradient-to-r from-ocean-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                  Bot EA, Indicator &amp; Signal Chuẩn Quỹ
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Kho công cụ giao dịch chuyên sâu từ A–Z tại{' '}
                <strong className="text-slate-900">ShopBotAZ</strong> — thuật toán kiểm định thực chiến,
                kiểm soát Drawdown chặt chẽ và đội ngũ kỹ sư đồng hành cài đặt VPS 1-1.
              </p>
            </div>

            {/* Quick 4-Section Highlight Cards: Bot EA • Indicator • Signal • Cộng đồng */}
            {/* 2-row internal card layout prevents any badge/title collision at all screen widths */}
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
                    {bots.length} EA
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      Bot EA
                    </p>
                    <p className="text-xs text-sky-100 font-medium mt-1">
                      Giao dịch tự động 24/5
                    </p>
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
                    {indicators.length} Chỉ báo
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      Indicator
                    </p>
                    <p className="text-xs text-indigo-100 font-medium mt-1">
                      Tín hiệu Non-Repaint
                    </p>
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
                    {signals.length} Live
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      Signal
                    </p>
                    <p className="text-xs text-emerald-100 font-medium mt-1">
                      Copy tài khoản Live
                    </p>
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
                    Bio 24/7
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 relative z-10">
                  <div className="min-w-0">
                    <p className="text-lg font-black tracking-tight leading-tight whitespace-nowrap">
                      Cộng đồng
                    </p>
                    <p className="text-xs text-amber-50 font-medium mt-1">
                      Tele • Zalo • YT • TikTok
                    </p>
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
                  <p className="text-xs font-bold text-slate-800">Độc quyền Công ty</p>
                  <p className="text-[11px] text-slate-500">Kiểm định thực chiến</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-ocean-100 flex items-center justify-center text-ocean-700 flex-shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">3 Mã Key Độc Lập</p>
                  <p className="text-[11px] text-slate-500">EA • IND • SIG Key</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 flex-shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Mua đứt / Thuê tháng</p>
                  <p className="text-[11px] text-slate-500">Linh hoạt ngân sách</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Store Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        {/* Global Filter Bar */}
        <Suspense fallback={<div className="h-24 bg-white rounded-2xl animate-pulse" />}>
          <FilterBar />
        </Suspense>

        {/* ================================================================ */}
        {/* SECTION 1: DANH SÁCH BOT EA (EXPERT ADVISORS)                    */}
        {/* ================================================================ */}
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
                      Danh sách Bot EA
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-ocean-100 text-ocean-800 border border-ocean-200">
                      Giao dịch tự động 100%
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Tìm thấy <strong>{bots.length}</strong> hệ thống Expert Advisor tự động vào lệnh, quản trị rủi ro và kiểm soát Drawdown trên MT4/MT5
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 bg-ocean-50/70 border border-ocean-100 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-ocean-600" />
                <span>Thư mục cài đặt: <code className="font-mono font-bold text-ocean-800">MQL4/5 → Experts</code></span>
              </div>
            </div>

            {bots.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bots.map((bot) => (
                  <BotCard key={bot.id} bot={bot} />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">
                  Không tìm thấy Bot EA nào phù hợp với bộ lọc hiện tại.
                </p>
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* SECTION 2: DANH SÁCH INDICATOR (CUSTOM TECHNICAL INDICATORS)     */}
        {/* ================================================================ */}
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
                      Danh sách Indicator
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                      Chỉ báo Tín hiệu & Phân tích
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Tìm thấy <strong>{indicators.length}</strong> chỉ báo kỹ thuật chuyên sâu (SMC/ICT, Volume Profile, Mũi tên xu hướng) hỗ trợ điểm vào lệnh chuẩn xác
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Cam kết Non-Repaint
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                  <BellRing className="w-3.5 h-3.5 text-amber-600" />
                  Báo Tín hiệu Mobile & Telegram
                </span>
              </div>
            </div>

            {/* Indicator Category Sub-filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                Nhóm chỉ báo:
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {indicators.map((indicator) => (
                  <IndicatorCard key={indicator.id} indicator={indicator} />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">
                  Không tìm thấy Indicator nào phù hợp với bộ lọc hiện tại.
                </p>
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* SECTION 3: DANH SÁCH SIGNAL (LIVE COPY TRADING SIGNALS)          */}
        {/* ================================================================ */}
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
                      Danh sách Signal
                    </h2>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Sao chép Giao dịch Thực chiến
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Tìm thấy <strong>{signals.length}</strong> kênh tín hiệu tài khoản Live đã xác thực, tự động sao chép lệnh sang tài khoản MT4/MT5 của bạn với độ trễ mili-giây
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  100% Tài khoản Real Live
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-xl">
                  <Users className="w-3.5 h-3.5 text-teal-600" />
                  Tự động cân bằng tỷ lệ Lot
                </span>
              </div>
            </div>

            {/* Signal Category Sub-filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                Nhóm tín hiệu:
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {signals.map((signal) => (
                  <SignalCard key={signal.id} signal={signal} />
                ))}
              </div>
            ) : (
              <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
                <p className="text-slate-500 text-sm">
                  Không tìm thấy kênh Signal nào phù hợp với bộ lọc hiện tại.
                </p>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
