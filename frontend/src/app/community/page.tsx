'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CommunityLink,
  CommunityPlatform,
  DEFAULT_COMMUNITY_LINKS,
  loadCommunityLinks,
} from '@/lib/community-links';
import {
  Compass,
  CheckCircle2,
  ExternalLink,
  Users,
  Headphones,
  ShieldCheck,
  Share2,
  ArrowLeft,
  Send,
  MessageCircle,
  Play,
  Music2,
  Globe,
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
  const [links, setLinks] = useState<CommunityLink[]>(DEFAULT_COMMUNITY_LINKS);
  const [copiedBioUrl, setCopiedBioUrl] = useState(false);

  useEffect(() => {
    setLinks(loadCommunityLinks().filter((item) => item.isActive));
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
            <span>Quay lại Cửa hàng</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyBioLink}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-ocean-700 bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm transition-colors"
          >
            {copiedBioUrl ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Đã sao chép!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Chia sẻ trang Bio</span>
              </>
            )}
          </button>
        </div>

        {/* Brand Bio Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-8 text-center shadow-lg relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-ocean-600 via-indigo-600 to-emerald-600 opacity-95" />

          <div className="relative z-10 flex flex-col items-center pt-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-ocean-600 to-slate-900 border-4 border-white shadow-xl flex items-center justify-center text-white mb-3">
              <Compass className="w-10 h-10 text-sky-200" />
            </div>

            <div className="inline-flex items-center gap-1.5">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Cộng đồng Hỗ trợ ShopBotAZ
              </h1>
              <CheckCircle2 className="w-5 h-5 text-ocean-600 fill-ocean-100" />
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-md mt-2 leading-relaxed">
              Kết nối trực tiếp với hệ thống kênh chính thức của công ty để nhận file cấu hình{' '}
              <code className="font-mono text-ocean-700 font-bold">.set</code>, hỗ trợ cài đặt VPS
              và cập nhật tín hiệu giao dịch mỗi ngày.
            </p>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-md mt-6 pt-5 border-t border-slate-100">
              <div className="flex flex-col items-center">
                <Users className="w-4 h-4 text-ocean-600 mb-1" />
                <span className="text-sm font-black text-slate-900">12,000+</span>
                <span className="text-[11px] text-slate-500">Trader tham gia</span>
              </div>
              <div className="flex flex-col items-center border-x border-slate-100">
                <Headphones className="w-4 h-4 text-emerald-600 mb-1" />
                <span className="text-sm font-black text-slate-900">24/7</span>
                <span className="text-[11px] text-slate-500">Hỗ trợ kỹ thuật</span>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-amber-600 mb-1" />
                <span className="text-sm font-black text-slate-900">Chính chủ</span>
                <span className="text-[11px] text-slate-500">Kênh xác thực</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bio Links List */}
        <div className="space-y-3.5">
          {links.map((item) => {
            const theme = getPlatformTheme(item.platform);
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center justify-between gap-4 p-4 sm:p-5 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${theme.borderHover}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform ${theme.iconBg}`}
                  >
                    <PlatformIcon platform={item.platform} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-ocean-700 transition-colors">
                        {item.title}
                      </h2>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${theme.badgeClass}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-ocean-50 text-slate-400 group-hover:text-ocean-600 flex items-center justify-center transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </div>
              </a>
            );
          })}
        </div>

        {/* Bottom Note */}
        <div className="text-center text-xs text-slate-400 pt-2">
          <p>
            ⚠️ Lưu ý: Chỉ tham gia các đường dẫn chính thức tại trang này để tránh nhóm giả mạo.
          </p>
        </div>
      </div>
    </div>
  );
}
