'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Heart } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-ocean-900 text-slate-300 py-12 border-t border-ocean-700/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-ocean-600 flex items-center justify-center text-white">
                <Compass className="w-5 h-5 text-sky-200" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                AllBot<span className="text-ocean-300">Hub</span>
              </span>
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
              <li>{t.footer.support1}</li>
              <li>{t.footer.support2}</li>
              <li>{t.footer.support3}</li>
              <li>{t.footer.support4}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-ocean-700/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>{t.footer.copyright}</p>
          <p className="flex items-center gap-1">
            {t.footer.builtWith} <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> {t.footer.forTraders}
          </p>
        </div>
      </div>
    </footer>
  );
}
