'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from './ThemeProvider';
import { useLanguage } from './LanguageProvider';
import { LANGUAGE_OPTIONS } from '@/lib/i18n';
import { FlagIcon } from './FlagIcon';
import { Button } from './ui/Button';
import {
  Compass,
  KeyRound,
  ShieldCheck,
  Search,
  LogOut,
  ChevronDown,
  Bot as BotIcon,
  Activity,
  Radio,
  Users,
  Menu,
  X,
  Sun,
  Moon,
  Check,
} from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, mounted: themeMounted, toggleTheme } = useTheme();
  const { locale, setLocale, t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeLang = LANGUAGE_OPTIONS.find((l) => l.code === locale) || LANGUAGE_OPTIONS[0];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (searchQuery.trim()) {
      router.push(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/');
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-ocean-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 group flex-shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-ocean-600 to-ocean-900 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-sky-200" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-ocean-900 leading-tight">
              ShopBot<span className="text-ocean-600">AZ</span>
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold uppercase tracking-wider -mt-0.5">
              Official Store
            </span>
          </div>
        </Link>

        {/* Desktop Search bar */}
        <form
          onSubmit={handleSearch}
          className="hidden xl:flex items-center flex-1 max-w-xs relative"
        >
          <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
          />
        </form>

        {/* Desktop Navigation links (lg+) */}
        <nav className="hidden lg:flex items-center gap-1 flex-shrink-0">
          <Link
            href="/#bots-section"
            className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-ocean-600 hover:bg-ocean-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <BotIcon className="w-4 h-4 text-ocean-600 flex-shrink-0" />
            <span>{t.nav.botEa}</span>
          </Link>

          <Link
            href="/#indicators-section"
            className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Activity className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>{t.nav.indicators}</span>
          </Link>

          <Link
            href="/#signals-section"
            className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Radio className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{t.nav.signals}</span>
          </Link>

          <Link
            href="/community"
            className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Users className="w-4 h-4 text-orange-500 flex-shrink-0" />
            <span>{t.nav.community}</span>
          </Link>

          {/* Language Switcher with Country Flags (Desktop) */}
          <div className="relative ml-1" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              aria-label={t.nav.language}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-bold text-slate-700 transition-colors"
            >
              <FlagIcon code={activeLang.flagCode} className="w-4 h-3 rounded-[2px] flex-shrink-0" />
              <span>{activeLang.short}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const isActive = opt.code === locale;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLocale(opt.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-ocean-50 text-ocean-700'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <FlagIcon code={opt.flagCode} className="w-5 h-3.5 rounded-[2px] flex-shrink-0" />
                        <span>{opt.label}</span>
                      </span>
                      {isActive && <Check className="w-3.5 h-3.5 text-ocean-600" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Light / Dark Mode Toggle (Desktop) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.lightMode : t.nav.darkMode}
            title={theme === 'dark' ? t.nav.lightMode : t.nav.darkMode}
            className="p-2 rounded-xl text-slate-600 hover:text-ocean-600 hover:bg-slate-100 border border-slate-200/80 transition-colors"
          >
            {themeMounted && theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {mounted && isAuthenticated ? (
            <>
              <Link
                href="/dashboard/licenses"
                className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-ocean-600 hover:bg-ocean-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{t.nav.licenses}</span>
              </Link>

              {user?.role === 'ADMIN' && (
                <Link
                  href="/dashboard/admin"
                  className="flex items-center gap-1.5 px-2.5 py-2 text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-200 whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{t.nav.admin}</span>
                </Link>
              )}

              {/* User Dropdown */}
              <div className="relative ml-1">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-800 text-sm font-medium transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-ocean-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[90px] truncate">
                    {user?.fullName || 'User'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400">{t.nav.signedInAs}</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-ocean-100 text-ocean-900">
                        {user?.role === 'ADMIN' ? t.nav.roleAdmin : t.nav.roleCustomer}
                      </span>
                    </div>

                    <Link
                      href="/dashboard/licenses"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <KeyRound className="w-4 h-4 text-slate-400" />
                      {t.nav.myLicenses}
                    </Link>

                    {user?.role === 'ADMIN' && (
                      <Link
                        href="/dashboard/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-amber-700 hover:bg-amber-50 font-semibold"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        {t.nav.adminPanel}
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      {t.nav.logout}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 ml-1">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="whitespace-nowrap">
                  {t.nav.login}
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm" className="whitespace-nowrap">
                  {t.nav.register}
                </Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile / Tablet Quick Actions + Theme Toggle + Hamburger (< lg) */}
        <div className="flex lg:hidden items-center gap-1.5">
          {/* Quick Language Cycle on Mobile Header */}
          <button
            type="button"
            onClick={() => {
              const idx = LANGUAGE_OPTIONS.findIndex((l) => l.code === locale);
              const next = LANGUAGE_OPTIONS[(idx + 1) % LANGUAGE_OPTIONS.length];
              setLocale(next.code);
            }}
            aria-label={t.nav.language}
            className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700"
          >
            <FlagIcon code={activeLang.flagCode} className="w-4 h-3 rounded-[2px]" />
            <span>{activeLang.short}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.lightMode : t.nav.darkMode}
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200/80 transition-colors"
          >
            {themeMounted && theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {mounted && isAuthenticated && user?.role === 'ADMIN' && (
            <Link
              href="/dashboard/admin"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.nav.admin}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200/80 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Collapsible Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-xl px-4 pt-3 pb-5 space-y-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600"
            />
          </form>

          {/* Language Selector Row with Flags (Mobile) */}
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGE_OPTIONS.map((opt) => {
              const isActive = opt.code === locale;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    isActive
                      ? 'bg-ocean-50 border-ocean-600 text-ocean-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <FlagIcon code={opt.flagCode} className="w-4 h-3 rounded-[2px]" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main 4 Section Links */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/#bots-section"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-ocean-50 hover:text-ocean-700 rounded-xl border border-slate-100"
            >
              <BotIcon className="w-4 h-4 text-ocean-600" />
              {t.nav.botEa}
            </Link>
            <Link
              href="/#indicators-section"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl border border-slate-100"
            >
              <Activity className="w-4 h-4 text-indigo-600" />
              {t.nav.indicators}
            </Link>
            <Link
              href="/#signals-section"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl border border-slate-100"
            >
              <Radio className="w-4 h-4 text-emerald-600" />
              {t.nav.signals}
            </Link>
            <Link
              href="/community"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-orange-50 hover:text-orange-700 rounded-xl border border-slate-100"
            >
              <Users className="w-4 h-4 text-orange-500" />
              {t.nav.community}
            </Link>
          </div>

          {/* Account Section */}
          <div className="pt-3 border-t border-slate-100">
            {mounted && isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 px-2 py-1">
                  <div className="w-8 h-8 rounded-full bg-ocean-600 text-white flex items-center justify-center text-xs font-bold">
                    {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href="/dashboard/licenses"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl"
                  >
                    <KeyRound className="w-4 h-4 text-emerald-600" />
                    {t.nav.myLicenses}
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link
                      href="/dashboard/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      {t.nav.adminPanel}
                    </Link>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    {t.nav.login}
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" className="w-full">
                    {t.nav.registerNow}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
