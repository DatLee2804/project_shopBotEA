import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Navbar } from '@/components/Navbar';
import Link from 'next/link';
import { Compass, ShieldCheck, Heart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'ShopBotAZ - Hệ thống Bot EA, Indicator & Signal MT4/MT5 Chuẩn Quỹ',
  description:
    'ShopBotAZ cung cấp giải pháp giao dịch tự động toàn diện từ A-Z: Bot EA, Indicator Non-Repaint và Signal Copy Trade trên MetaTrader 4 & MetaTrader 5.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('shopbotaz_theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex flex-col min-h-screen bg-canvas text-slate-900 antialiased transition-colors duration-200">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-ocean-900 text-slate-300 py-12 border-t border-ocean-700/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div className="col-span-1 md:col-span-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-ocean-600 flex items-center justify-center text-white">
                      <Compass className="w-5 h-5 text-sky-200" />
                    </div>
                    <span className="font-extrabold text-xl tracking-tight text-white">
                      ShopBot<span className="text-ocean-300">AZ</span>
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 max-w-sm mb-4 leading-relaxed">
                    Nền tảng cung cấp giải pháp giao dịch thuật toán toàn diện từ A–Z cho MT4/MT5:
                    Bot EA tự động, Indicator Non-Repaint và Signal Copy Trade thực chiến.
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Bảo mật file thực thi .ex4/.ex5 trên Cloudflare R2 / S3
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold text-sm mb-3">Liên kết nhanh</h4>
                  <ul className="space-y-2 text-xs text-slate-400">
                    <li>
                      <Link href="/" className="hover:text-white transition-colors">
                        Cửa hàng Bot, Indicator & Signal
                      </Link>
                    </li>
                    <li>
                      <Link href="/community" className="hover:text-white transition-colors">
                        Cộng đồng Hỗ trợ (Bio)
                      </Link>
                    </li>
                    <li>
                      <Link href="/dashboard/licenses" className="hover:text-white transition-colors">
                        Kho License của tôi
                      </Link>
                    </li>
                    <li>
                      <Link href="/register" className="hover:text-white transition-colors">
                        Đăng ký tài khoản
                      </Link>
                    </li>
                    <li>
                      <Link href="/login" className="hover:text-white transition-colors">
                        Đăng nhập
                      </Link>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-white font-semibold text-sm mb-3">Hỗ trợ kỹ thuật</h4>
                  <ul className="space-y-2 text-xs text-slate-400">
                    <li>API Xác thực MQL4/MQL5</li>
                    <li>Hướng dẫn cài Bot trên VPS</li>
                    <li>Chính sách hoàn tiền</li>
                    <li>Điều khoản dịch vụ</li>
                  </ul>
                </div>
              </div>

              <div className="pt-8 border-t border-ocean-700/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
                <p>© 2026 ShopBotAZ. Tất cả quyền được bảo lưu.</p>
                <p className="flex items-center gap-1">
                  Xây dựng với <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> cho cộng đồng Trader
                </p>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}

