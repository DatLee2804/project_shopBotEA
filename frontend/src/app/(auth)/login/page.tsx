'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguage } from '@/components/LanguageProvider';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { Compass, Lock, Mail, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await authApi.login({ email: normalizedEmail, password });
      if (res.data.success && res.data.data) {
        const { user, accessToken, refreshToken } = res.data.data;
        setAuth(user, accessToken, refreshToken);
        if (user.role === 'ADMIN') {
          router.push('/dashboard/admin');
        } else {
          router.push('/');
        }
      } else {
        setErrorMsg(res.data.message || 'Đăng nhập không thành công');
      }
    } catch (err: any) {
      const status = err.response?.status;
      const errorCode = err.response?.data?.errorCode;
      const isDbOrNetworkOffline =
        !err.response ||
        status === 503 ||
        status === 500 ||
        errorCode === 'DB_OFFLINE';

      // Cho phép đăng nhập ngay tài khoản mẫu để test UI Dashboard kể cả khi Backend/DB đang offline
      const isSimpleAdmin =
        (normalizedEmail === 'admin' || normalizedEmail === 'amdin') &&
        password === '123456';
      const isStandardAdmin =
        normalizedEmail === 'admin@oceanea.com' && password === 'Password@123';
      const isDemoBuyer =
        normalizedEmail === 'trader@oceanea.com' && password === 'Password@123';

      if (isDbOrNetworkOffline) {
        if (isSimpleAdmin || isStandardAdmin) {
          const demoAdmin = {
            id: 'demo-admin-oceanea',
            email: normalizedEmail,
            fullName: 'OceanEA Official Admin',
            role: 'ADMIN' as const,
            balance: 18490,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setAuth(demoAdmin, 'demo-admin-access-token', 'demo-admin-refresh-token');
          router.push('/dashboard/admin');
          return;
        }

        if (isDemoBuyer) {
          const demoBuyer = {
            id: 'demo-trader-oceanea',
            email: 'trader@oceanea.com',
            fullName: 'John Trader',
            role: 'BUYER' as const,
            balance: 500,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setAuth(demoBuyer, 'demo-trader-access-token', 'demo-trader-refresh-token');
          router.push('/dashboard/licenses');
          return;
        }
      }

      const msg =
        err.response?.data?.message || 'Email hoặc mật khẩu không chính xác';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const fillTestAccount = (accEmail: string, accPass = 'Password@123') => {
    setEmail(accEmail);
    setPassword(accPass);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-b from-ocean-50 to-canvas">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl">
        <div className="text-center mb-7">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-black overflow-hidden items-center justify-center mb-3 shadow-md border border-slate-200">
            <img src="/logo-icon.jpg" alt="AllBotHub" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t.auth.loginTitle}</h1>
          <p className="text-xs text-slate-500 mt-1">{t.auth.loginSub}</p>
        </div>

        {errorMsg && (
          <div className="mb-6">
            <Toast type="error" message={errorMsg} onClose={() => setErrorMsg(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              {t.auth.emailOrUser}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin hoặc trader@oceanea.com"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">{t.auth.password}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full mt-2" isLoading={isLoading}>
            {t.auth.loginBtn}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        {/* Quick test account buttons */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <p className="text-[11px] font-semibold text-slate-400 uppercase text-center mb-2">
            Tài khoản mẫu để test nhanh:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillTestAccount('trader@oceanea.com')}
              className="px-3 py-2 bg-slate-100 hover:bg-ocean-50 hover:text-ocean-700 rounded-xl text-xs font-semibold text-slate-700 transition-colors text-center"
            >
              👤 Khách mua / thuê
            </button>
            <button
              type="button"
              onClick={() => fillTestAccount('admin', '123456')}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 hover:text-amber-800 rounded-xl text-xs font-semibold text-amber-700 transition-colors text-center border border-amber-200"
            >
              👑 Quản trị Admin
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">
            {t.auth.noAccount}{' '}
            <Link href="/register" className="font-bold text-ocean-600 hover:underline">
              {t.auth.registerNow}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
