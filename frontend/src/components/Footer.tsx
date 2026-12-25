'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Heart } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export function Footer() {
  const { t, locale } = useLanguage();

  const legalLabels = {
    vps:
      locale === 'en'
        ? 'VPS & MT4/MT5 Setup Guide'
        : locale === 'zh'
          ? 'VPS 与 MT4/MT5 安装指南'
          : 'Hướng dẫn cài VPS & MT4/MT5',
    terms:
      locale === 'en'
        ? 'Terms of Service'
        : locale === 'zh'
          ? '服务条款'
          : 'Điều khoản dịch vụ',
    refund:
      locale === 'en'
        ? 'Refund Policy'
        : locale === 'zh'
          ? '退款政策'
          : 'Chính sách hoàn tiền',
  };

  return (
    <footer className="bg-ocean-900 text-slate-300 py-12 border-t border-ocean-700/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="mb-3">
              <img
                src="/logo-dark.png"
                alt="AllBotHub"
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-400 max-w-sm mb-4 leading-relaxed">
              {t.footer.desc}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              {t.footer.security}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">{t.footer.quickLinks}</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  {t.footer.storeLink}
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white transition-colors">
                  {t.footer.communityLink}
                </Link>
              </li>
              <li>
                <Link href="/dashboard/licenses" className="hover:text-white transition-colors">
                  {t.footer.licensesLink}
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  {t.footer.registerLink}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  {t.footer.loginLink}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">{t.footer.techSupport}</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/vps-guide" className="hover:text-white transition-colors">
                  {legalLabels.vps}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  {legalLabels.terms}
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white transition-colors">
                  {legalLabels.refund}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-ocean-700/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>{t.footer.copyright}</p>
          <p className="flex items-center gap-1">
            {t.footer.builtWith} <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />{' '}
            {t.footer.forTraders}
          </p>
        </div>
      </div>
    </footer>
  );
}
