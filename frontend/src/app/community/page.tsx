'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import { contentApi } from '@/lib/api-client';
import { CommunityLinkItem, CommunityPlatform } from '@/types';
import {
  CheckCircle2,
  ExternalLink,
  Headphones,
  ShieldCheck,
  Share2,
  ArrowLeft,
  Send,
  MessageCircle,
  Play,
  Music2,
  Globe,
  Loader2,
  Info,
} from 'lucide-react';

function PlatformIcon({ platform }: { platform: CommunityPlatform }) {
  switch (platform) {
    case 'TELEGRAM':
      return <Send className="w-5 h-5" />;
    case 'ZALO':
      return <MessageCircle className="w-5 h-5" />;
    case 'YOUTUBE':
      return <Play className="w-5 h-5 fill-current" />;
    case 'TIKTOK':
      return <Music2 className="w-5 h-5" />;
    default:
      return <Globe className="w-5 h-5" />;
  }
}

function getPlatformTheme(platform: CommunityPlatform) {
  switch (platform) {
    case 'TELEGRAM':
      return {
        iconBg: 'bg-sky-500 text-white shadow-sky-500/30',
        borderHover: 'hover:border-sky-400 hover:shadow-sky-500/10',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
        label: 'Telegram',
      };
    case 'ZALO':
      return {
        iconBg: 'bg-blue-600 text-white shadow-blue-600/30',
        borderHover: 'hover:border-blue-400 hover:shadow-blue-600/10',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        label: 'Zalo',
      };
    case 'YOUTUBE':
      return {
        iconBg: 'bg-red-600 text-white shadow-red-600/30',
        borderHover: 'hover:border-red-400 hover:shadow-red-600/10',
        badgeClass: 'bg-red-50 text-red-700 border-red-200',
        label: 'YouTube',
      };
    case 'TIKTOK':
      return {
        iconBg: 'bg-slate-900 text-white shadow-slate-900/30',
        borderHover: 'hover:border-slate-500 hover:shadow-slate-900/10',
        badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
        label: 'TikTok',
      };
    default:
      return {
        iconBg: 'bg-ocean-600 text-white shadow-ocean-600/30',
        borderHover: 'hover:border-ocean-400 hover:shadow-ocean-600/10',
        badgeClass: 'bg-ocean-50 text-ocean-700 border-ocean-200',
        label: 'Cộng đồng',
      };
  }
}

export default function CommunityBioPage() {
  const { t } = useLanguage();
  const [links, setLinks] = useState<CommunityLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedBioUrl, setCopiedBioUrl] = useState(false);

  useEffect(() => {
    let active = true;
    contentApi
      .getCommunityLinks()
      .then((res) => {
        if (!active) return;
        if (res.data.success && Array.isArray(res.data.data)) {
          setLinks(res.data.data.filter((item) => item.isActive));
        }
      })
      .catch(() => {
        if (active) setLinks([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyBioLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedBioUrl(true);
      setTimeout(() => setCopiedBioUrl(false), 2000);
    } catch {
      setCopiedBioUrl(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-ocean-100/70 via-slate-50 to-canvas py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-7">
        {/* Top bar: Back + Share Bio */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ocean-700 bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.community.backToStore}</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyBioLink}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-ocean-700 bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm transition-colors"
          >
            {copiedBioUrl ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">{t.community.copied}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{t.community.shareBio}</span>
              </>
            )}
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm text-center space-y-4">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-black overflow-hidden items-center justify-center shadow-md border border-slate-200 mx-auto">
            <img src="/logo-icon.jpg" alt="AllBotHub" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">AllBotHub Official Community</h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto leading-relaxed">
              {t.community.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <Headphones className="w-3.5 h-3.5 text-ocean-600" />
              Hỗ trợ kỹ thuật MT4/MT5
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Kênh chính thức AllBotHub
            </span>
          </div>
        </div>

        {/* Bio Links List (from PostgreSQL) */}
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-7 h-7 text-ocean-600 animate-spin" />
          </div>
        ) : links.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-2">
            <Info className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              Các kênh cộng đồng chính thức đang được cập nhật.
            </p>
            <p className="text-xs text-slate-500">
              Bạn có thể gửi yêu cầu tư vấn trực tiếp trên từng trang sản phẩm để đội ngũ AllBotHub
              liên hệ hỗ trợ.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((item) => {
              const theme = getPlatformTheme(item.platform);
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center gap-4 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm transition-all ${theme.borderHover}`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${theme.iconBg}`}
                  >
                    <PlatformIcon platform={item.platform} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-ocean-700 transition-colors">
                        {item.title}
                      </h2>
                      {item.badge && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${theme.badgeClass}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.subtitle}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-ocean-600 flex-shrink-0" />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
