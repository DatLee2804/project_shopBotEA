'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguage } from '@/components/LanguageProvider';
import { FlagIcon } from '@/components/FlagIcon';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import {
  Compass,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react';

interface CountryDialOption {
  id: string;
  iso: string;
  dial: string;
  name: string;
}

const COUNTRY_CODES: CountryDialOption[] = [
  { id: 'VN', iso: 'vn', dial: '+84', name: 'Vietnam' },
  { id: 'US', iso: 'us', dial: '+1', name: 'United States' },
  { id: 'CN', iso: 'cn', dial: '+86', name: 'China' },
  { id: 'GB', iso: 'gb', dial: '+44', name: 'United Kingdom' },
  { id: 'SG', iso: 'sg', dial: '+65', name: 'Singapore' },
  { id: 'AU', iso: 'au', dial: '+61', name: 'Australia' },
  { id: 'JP', iso: 'jp', dial: '+81', name: 'Japan' },
  { id: 'KR', iso: 'kr', dial: '+82', name: 'South Korea' },
  { id: 'TH', iso: 'th', dial: '+66', name: 'Thailand' },
  { id: 'MY', iso: 'my', dial: '+60', name: 'Malaysia' },
  { id: 'ID', iso: 'id', dial: '+62', name: 'Indonesia' },
  { id: 'PH', iso: 'ph', dial: '+63', name: 'Philippines' },
  { id: 'IN', iso: 'in', dial: '+91', name: 'India' },
  { id: 'HK', iso: 'hk', dial: '+852', name: 'Hong Kong' },
  { id: 'TW', iso: 'tw', dial: '+886', name: 'Taiwan' },
  { id: 'DE', iso: 'de', dial: '+49', name: 'Germany' },
  { id: 'FR', iso: 'fr', dial: '+33', name: 'France' },
  { id: 'CA', iso: 'ca', dial: '+1', name: 'Canada' },
  { id: 'AE', iso: 'ae', dial: '+971', name: 'UAE' },
  { id: 'RU', iso: 'ru', dial: '+7', name: 'Russia' },
  { id: 'BR', iso: 'br', dial: '+55', name: 'Brazil' },
];

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [countryId, setCountryId] = useState('VN');
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedCountry = COUNTRY_CODES.find((c) => c.id === countryId) || COUNTRY_CODES[0];
  const filteredCountries = COUNTRY_CODES.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.dial.includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanedPhone = phoneNumber.replace(/[^\d]/g, '');
    if (cleanedPhone.length < 6 || cleanedPhone.length > 15) {
      setErrorMsg('Số điện thoại không hợp lệ (cần từ 6 đến 15 chữ số)');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp');
      return;
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    if (!passwordRegex.test(password)) {
      setErrorMsg(
        'Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt (@$!%*?&)',
      );
      return;
    }

    const formattedPhone = `${selectedCountry.dial} ${cleanedPhone}`;

    setIsLoading(true);
    try {
      const res = await authApi.register({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: formattedPhone,
      });
      if (res.data.success && res.data.data) {
        const { user, accessToken, refreshToken } = res.data.data;
        setAuth({ ...user, phone: formattedPhone }, accessToken, refreshToken);
        router.push('/');
      } else {
        setErrorMsg(res.data.message || 'Đăng ký không thành công');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đã có lỗi xảy ra, vui lòng thử lại';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-b from-ocean-50 to-canvas">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl">
        <div className="text-center mb-7">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-black overflow-hidden items-center justify-center mb-3 shadow-md border border-slate-200">
            <img src="/logo-icon.jpg" alt="AllBotHub" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t.auth.registerTitle}</h1>
          <p className="text-xs text-slate-500 mt-1">{t.auth.registerSub}</p>
        </div>

        {errorMsg && (
          <div className="mb-6">
            <Toast type="error" message={errorMsg} onClose={() => setErrorMsg(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              {t.auth.fullName}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* International Phone Field with Real Country Flags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              {t.auth.phoneIntl}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-shrink-0" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setCountryOpen(!countryOpen)}
                  className="h-full min-w-[118px] sm:min-w-[126px] flex items-center justify-between gap-2 px-3 py-2.5 text-xs sm:text-sm font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-ocean-600 transition-all"
                >
                  <span className="flex items-center gap-2">
                    <FlagIcon code={selectedCountry.iso} className="w-5 h-3.5 rounded-[2px] flex-shrink-0" />
                    <span className="text-slate-800">{selectedCountry.dial}</span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </button>

                {countryOpen && (
                  <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                    <div className="p-2 border-b border-slate-100">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                        <input
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder={t.auth.searchCountry}
                          className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-ocean-600"
                        />
                      </div>
                    </div>
                    <div className="max-h-56 overflow-y-auto py-1">
                      {filteredCountries.map((c) => {
                        const isSelected = c.id === countryId;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setCountryId(c.id);
                              setCountryOpen(false);
                              setCountrySearch('');
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs transition-colors ${
                              isSelected
                                ? 'bg-ocean-50 text-ocean-700 font-bold'
                                : 'text-slate-700 hover:bg-slate-50 font-medium'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <FlagIcon code={c.iso} className="w-5 h-3.5 rounded-[2px] flex-shrink-0" />
                              <span className="truncate">{c.name}</span>
                            </span>
                            <span className="flex items-center gap-1.5 flex-shrink-0 font-mono text-slate-500">
                              <span>{c.dial}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-ocean-600" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative flex-1 min-w-0">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="912 345 678"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1.5">
              <span>{t.auth.selectedRegion}</span>
              <FlagIcon code={selectedCountry.iso} className="w-4 h-2.5 rounded-[1px]" />
              <strong className="text-slate-600">
                {selectedCountry.name} ({selectedCountry.dial})
              </strong>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              {t.auth.password}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&).
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              {t.auth.confirmPassword}
            </label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2" isLoading={isLoading}>
            {t.auth.createAccountBtn}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            {t.auth.haveAccount}{' '}
            <Link href="/login" className="font-bold text-ocean-600 hover:underline">
              {t.auth.loginLink}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
