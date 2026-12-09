import React from 'react';
import { HomeClient, HomeSearchParams } from '@/components/HomeClient';
import { Bot, Indicator, Signal } from '@/types';
import { fallbackBots, fallbackIndicators, fallbackSignals } from '@/lib/fallback-data';

interface HomePageProps {
  searchParams: HomeSearchParams;
}

function getBaseApi(): string {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000/api/v1').replace(
    'localhost',
    '127.0.0.1',
  );
}

async function getBots(params: HomeSearchParams): Promise<Bot[]> {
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

function filterLocalBots(params: HomeSearchParams): Bot[] {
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

async function getIndicators(params: HomeSearchParams): Promise<Indicator[]> {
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

function filterLocalIndicators(params: HomeSearchParams): Indicator[] {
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

async function getSignals(params: HomeSearchParams): Promise<Signal[]> {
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

function filterLocalSignals(params: HomeSearchParams): Signal[] {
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

  return (
    <HomeClient
      bots={bots}
      indicators={indicators}
      signals={signals}
      searchParams={searchParams}
      showBots={showBots}
      showIndicators={showIndicators}
      showSignals={showSignals}
    />
  );
}
