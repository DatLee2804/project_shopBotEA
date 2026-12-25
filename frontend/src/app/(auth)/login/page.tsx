'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api-client';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguage } from '@/components/LanguageProvider';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { Lock, Mail, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth, logout } = useAuthStore();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Xóa mọi phiên demo cũ nếu còn lưu trong trình duyệt
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('oceanea_access_token');
    if (token?.startsWith('demo-')) {
      logout();
    }
  }, [logout]);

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
          router.push('/dashboard/licenses');
        }
      } else {
        setErrorMsg(res.data.message || 'Đăng nhập không thành công');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        (!err.response
          ? 'Không thể kết nối máy chủ. Vui lòng thử lại sau.'
          : 'Email hoặc mật khẩu không chính xác');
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
                type="email"
                required
                autoComplete="email"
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
                autoComplete="current-password"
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
