'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { Compass, Lock, Mail, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';

const COUNTRY_CODES = [
  { code: '+84', flag: '🇻🇳', name: 'Vietnam', short: 'VN' },
  { code: '+1', flag: '🇺🇸', name: 'United States', short: 'US' },
  { code: '+44', flag: '🇬🇧', name: 'United Kingdom', short: 'UK' },
  { code: '+65', flag: '🇸🇬', name: 'Singapore', short: 'SG' },
  { code: '+61', flag: '🇦🇺', name: 'Australia', short: 'AU' },
  { code: '+81', flag: '🇯🇵', name: 'Japan', short: 'JP' },
  { code: '+82', flag: '🇰🇷', name: 'South Korea', short: 'KR' },
  { code: '+66', flag: '🇹🇭', name: 'Thailand', short: 'TH' },
  { code: '+60', flag: '🇲🇾', name: 'Malaysia', short: 'MY' },
  { code: '+62', flag: '🇮🇩', name: 'Indonesia', short: 'ID' },
  { code: '+63', flag: '🇵🇭', name: 'Philippines', short: 'PH' },
  { code: '+91', flag: '🇮🇳', name: 'India', short: 'IN' },
  { code: '+852', flag: '🇭🇰', name: 'Hong Kong', short: 'HK' },
  { code: '+886', flag: '🇹🇼', name: 'Taiwan', short: 'TW' },
  { code: '+86', flag: '🇨🇳', name: 'China', short: 'CN' },
  { code: '+49', flag: '🇩🇪', name: 'Germany', short: 'DE' },
  { code: '+33', flag: '🇫🇷', name: 'France', short: 'FR' },
  { code: '+1-CA', flag: '🇨🇦', name: 'Canada (+1)', short: 'CA', dial: '+1' },
  { code: '+971', flag: '🇦🇪', name: 'UAE', short: 'AE' },
  { code: '+7', flag: '🇷🇺', name: 'Russia', short: 'RU' },
  { code: '+55', flag: '🇧🇷', name: 'Brazil', short: 'BR' },
];

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [fullName, setFullName] = useState('');
  const [countryKey, setCountryKey] = useState('+84');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryKey) || COUNTRY_CODES[0];
  const dialCode = selectedCountry.dial || selectedCountry.code;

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
    if (password.length < 8) {
      setErrorMsg('Mật khẩu cần tối thiểu 8 ký tự');
      return;
    }

    const formattedPhone = `${dialCode} ${cleanedPhone}`;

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
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-br from-ocean-600 to-ocean-900 items-center justify-center text-white mb-3 shadow-md">
            <Compass className="w-6 h-6 text-sky-200" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Tạo tài khoản ShopBotAZ</h1>
          <p className="text-xs text-slate-500 mt-1">Đăng ký để mua và thuê Bot/Indicator &amp; Signal chính thức</p>
        </div>

        {errorMsg && (
          <div className="mb-6">
            <Toast type="error" message={errorMsg} onClose={() => setErrorMsg(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Họ và tên</label>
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

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Số điện thoại (Quốc tế)
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Chọn mã quốc gia"
                value={countryKey}
                onChange={(e) => setCountryKey(e.target.value)}
                className="w-[138px] sm:w-[152px] flex-shrink-0 px-2.5 py-2.5 text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all cursor-pointer"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.short} ({c.dial || c.code})
                  </option>
                ))}
              </select>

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
            <p className="text-[11px] text-slate-400 mt-1">
              Mã vùng đang chọn: <strong className="text-slate-600">{selectedCountry.flag} {selectedCountry.name} ({dialCode})</strong>
            </p>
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
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Mật khẩu</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Xác nhận mật khẩu</label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2" isLoading={isLoading}>
            Tạo tài khoản
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            Đã có tài khoản?{' '}
            <Link href="/login" className="font-bold text-ocean-600 hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
