import React from 'react';
import { HomeClient, HomeSearchParams } from '@/components/HomeClient';
import { Bot, Indicator, Signal } from '@/types';
import { getServerApiBaseUrl } from '@/lib/api-url';

interface HomePageProps {
  searchParams: HomeSearchParams;
}

interface FetchResult<T> {
  items: T[];
  error: boolean;
}

async function getBots(params: HomeSearchParams): Promise<FetchResult<Bot>> {
  try {
    const url = new URL(`${getServerApiBaseUrl()}/bots`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.minWinRate) url.searchParams.set('minWinRate', params.minWinRate);
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { items: [], error: true };
    const json = await res.json();
    return { items: Array.isArray(json.data) ? json.data : [], error: false };
  } catch {
    return { items: [], error: true };
  }
}

async function getIndicators(params: HomeSearchParams): Promise<FetchResult<Indicator>> {
  try {
    const url = new URL(`${getServerApiBaseUrl()}/indicators`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.category && params.category !== 'ALL') url.searchParams.set('category', params.category);
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { items: [], error: true };
    const json = await res.json();
    return { items: Array.isArray(json.data) ? json.data : [], error: false };
  } catch {
    return { items: [], error: true };
  }
}

async function getSignals(params: HomeSearchParams): Promise<FetchResult<Signal>> {
  try {
    const url = new URL(`${getServerApiBaseUrl()}/signals`);
    if (params.search) url.searchParams.set('search', params.search);
    if (params.platform && params.platform !== 'ALL') url.searchParams.set('platform', params.platform);
    if (params.signalCategory && params.signalCategory !== 'ALL') {
      url.searchParams.set('category', params.signalCategory);
    }
    if (params.sort) url.searchParams.set('sort', params.sort);

    const res = await fetch(url.toString(), {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { items: [], error: true };
    const json = await res.json();
    return { items: Array.isArray(json.data) ? json.data : [], error: false };
  } catch {
    return { items: [], error: true };
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const activeType = searchParams.type || 'ALL';
  const showBots = activeType === 'ALL' || activeType === 'BOT_EA';
  const showIndicators = activeType === 'ALL' || activeType === 'INDICATOR';
  const showSignals = activeType === 'ALL' || activeType === 'SIGNAL';

  const [botsRes, indicatorsRes, signalsRes] = await Promise.all([
    showBots ? getBots(searchParams) : Promise.resolve({ items: [], error: false }),
    showIndicators ? getIndicators(searchParams) : Promise.resolve({ items: [], error: false }),
    showSignals ? getSignals(searchParams) : Promise.resolve({ items: [], error: false }),
  ]);

  const apiError = botsRes.error || indicatorsRes.error || signalsRes.error;

  return (
    <HomeClient
      bots={botsRes.items}
      indicators={indicatorsRes.items}
      signals={signalsRes.items}
      searchParams={searchParams}
      showBots={showBots}
      showIndicators={showIndicators}
      showSignals={showSignals}
      apiError={apiError}
    />
  );
}
